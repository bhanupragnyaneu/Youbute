import { uploadImageToCloudinary } from '../utils/Cloudinary.js';
import { AsyncHandler } from '../utils/AsyncHandler.js';
import User from '../models/user.models.js';
import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
// import { generateaccesstoken, generaterefreshtoken } from '../models/user.models.js';


const generateAccessAndRefreshTokens = async (useri) => {
    try {
        const user = await User.findById(useri._id)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })

        return { accessToken, refreshToken }


    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating referesh and access token")
    }
}


export const registerUser = AsyncHandler(async (req, res) => {
    //extract user data from request body and files
    const { username, email, fullName, password } = req.body;
    if (
        [fullName, email, username, password].some((field) => field?.trim() === "")
    ) {
        throw new ApiError(400, "All fields are required")
    }
    // Check if user already exists
    const existingUser = await User.findOne({
        $or: [{ username }, { email }]
    })
    if (existingUser) {
        throw new ApiError(400, "User already exists");
    }
    // check avatar and coverImage files are present
    const avatarFile = req.files['avatar'] ? req.files['avatar'][0] : null;
    const coverImageFile = req.files['coverImage'] ? req.files['coverImage'][0] : null;
    // upload avatar and coverImage to cloudinary and get the urls

    if (!avatarFile) {
        throw new ApiError(400, "Avatar image is required");
    }
    const avatarUrl = await uploadImageToCloudinary(avatarFile.path);
    const coverImageUrl = await uploadImageToCloudinary(coverImageFile.path);

    // Create new user
    const newUser = new User({
        username,
        email,
        fullName,
        avatar: avatarUrl.secure_url,
        coverImage: coverImageUrl ? coverImageUrl.secure_url : null,
        password
    });
    await newUser.save();
    // check is user is saved successfully
    const createdUser = await User.findById(newUser._id).select('-password -refreshToken');
    if (!createdUser) {
        throw new ApiError(500, "Failed to create user");
    }
    res.status(201).json(
        new ApiResponse(
            201,
            "User registered successfully",
            createdUser
        )
    );
});

export const loginUser = AsyncHandler(async (req, res) => {
    // extract username and password
    const { username, email, password } = req.body;
    // get user details from backend
    const user = await User.findOne({
        $or: [{ username }, { email }]
    });

    if (!user) {
        throw new ApiError(404, "User not found");
    }
    // compare password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid credentials");
    }
    // generate access and refresh tokens
    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user)

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                "User logged In Successfully",
                {
                    user: loggedInUser, accessToken, refreshToken
                }
            )
        )
});


export const logoutUser = AsyncHandler(async (req, res) => {
    // clear the refresh token from user document using user details from req
    await User.findByIdAndUpdate(
        req.user._id,
        { $unset: { refreshToken: 1 } },
        { new: true });
    // clear the access and refresh tokens from cookies
    const options = {
        httpOnly: true,
        secure: true
    }
    res.clearCookie("accessToken", options);
    res.clearCookie("refreshToken", options);
    res.status(200).json(
        new ApiResponse(
            200,
            null,
            "User logged out successfully"
        )
    );
});


export const refreshAccessToken = AsyncHandler(async (req, res) => {
    // extract refresh token from req cookie
    // decode the refresh token and get user id from it
    // find user by id and check if user exists
    // if user exists, generate new access token a
    // update the refreshToken and return the new access token and refresh token in response

    const refreshToken = req.cookies?.refreshToken || req.headers?.authorization?.replace("Bearer ", "");
    const decodedToken = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    const user = await User.findById(decodedToken.id)
    const { accessToken, newRefreshToken } = await generateAccessAndRefreshTokens(user);
    const options = {
        httpOnly: true,
        secure: true
    }
    res.status(200).cookie("accessToken", accessToken, options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(
            new ApiResponse(
                200,
                "Access token refreshed successfully",
                {
                    accessToken, refreshToken: newRefreshToken
                }
            )
        )
});

export const changePassword = AsyncHandler(async (req, res) => {
    // retrieve user from req object
    // throw error if new password is same as old password
    // save the new password to the doc (will get hased autoatically- method in schema)
    const user = await User.findById(req.user._id);
    const isSamePassword = await user.comparePassword(req.body.newPassword);
    if (isSamePassword) {
        throw new ApiError(400, "New password cannot be same as old password");
    } 
    user.password = req.body.newPassword;
    await user.save();
    res.status(200).json(
        new ApiResponse(
            200,
            "Password changed successfully",
            null
        )
    );
});


export const getUserDetails = AsyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(
            200,
            "User details retrieved successfully",
            req.user
        )
    );
});

export const updateAcccountDetails = AsyncHandler(async (req, res) => {
    const { fullName, email } = req.body;
    const user = await User.findByIdAndUpdate(
        req.user.id,
        { fullName, email },
        { new: true }
    ).select("-password");
    res.status(200).json(
        new ApiResponse(
            200,
            "Account details updated successfully",
            user
        )
    );
});


export const updateAvatar = AsyncHandler(async (req, res) => {
    const avatarFile = req.files['avatar'] ? req.files['avatar'][0] : null;
    if (!avatarFile) {
        throw new ApiError(400, "Avatar image is required");
    }
    const avatarUrl = await uploadImageToCloudinary(avatarFile.path);
    const user = await User.findByIdAndUpdate(
        req.user.id,
        { avatar: avatarUrl.url },
        { new: true }
    ).select("-password");
    res.status(200).json(
        new ApiResponse(
            200,
            "Avatar updated successfully",
            user
        )
    );
});


export const updateCoverImage = AsyncHandler(async (req, res) => {
    const coverImageFile = req.files['coverImage'] ? req.files['coverImage'][0] : null;
    if (!coverImageFile) {
        throw new ApiError(400, "Cover image is required");
    }
    const coverImageUrl = await uploadImageToCloudinary(coverImageFile.path);
    const user = await User.findByIdAndUpdate(
        req.user.id,
        { coverImage: coverImageUrl.url },
        { new: true }
    ).select("-password");
    res.status(200).json(
        new ApiResponse(
            200,
            "Cover image updated successfully",
            user
        )
    );
});