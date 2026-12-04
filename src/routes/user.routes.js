import router from 'express';
import { upload } from '../middleware/multer.middleware.js';
import { registerUser, loginUser, logoutUser, refreshAccessToken, changePassword, getUserDetails, updateAcccountDetails,
    updateAvatar, updateCoverImage
 } from '../controllers/user.controller.js';
 import { getWatchHistory, getChannelProfile } from '../controllers/video.controller.js';
import { verifyJWT } from '../middleware/auth.middleware.js';
const routes = router();


routes.route('/register').post(
    upload.fields([
        { name: 'avatar', maxCount: 1 },
        { name: 'coverImage', maxCount: 1 }
    ]),
    registerUser
);

routes.route('/login').post(loginUser);
routes.route('/logout').post(verifyJWT, logoutUser);
routes.route('/refresh-token').get(refreshAccessToken);
routes.route('/change-password').post(verifyJWT, changePassword);
routes.route('/get-user-details').get(verifyJWT, getUserDetails);
routes.route('/update-account-details').patch(verifyJWT, updateAcccountDetails);
routes.route('/update-avatar').patch(upload.fields([
    { name: 'avatar', maxCount: 1 }
]), verifyJWT, updateAvatar);
routes.route('/update-cover-image').patch(upload.fields([
    { name: 'coverImage', maxCount: 1 }
]), verifyJWT, updateCoverImage);
routes.route('/get-watch-history').get(verifyJWT, getWatchHistory);
routes.route('/get-channel-profile/:username').get(verifyJWT, getChannelProfile);
export default routes;