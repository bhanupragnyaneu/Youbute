import jwt from "jsonwebtoken";
import User from "../models/user.models.js";
import { ApiError } from "../utils/ApiError.js";

// retrieves user details using valid access token / also passes to verify correct access token
export const verifyJWT = async (req, res, next) => {
    try {
        // extract access token from req cookie
        const token = req.cookies?.accessToken || req.headers?.authorization?.replace("Bearer ", "");
        if (!token) {
            throw new ApiError(401, "Unauthorized request");
        }
        // decode the access token and get user id from it
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        // find user by id and check if user exists
        const user = await User.findById(decodedToken.id).select('-password -refreshToken');
        // if user exists, attach user to req object and call next()
        if (!user) {
            throw new ApiError(401, "Unauthorized request");
        }
        req.user = user;
        next();
    }
    catch (error) {
        throw new ApiError(401, "Invalid access token");
    }
}