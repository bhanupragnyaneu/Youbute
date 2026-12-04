import mongoose from 'mongoose';
import { User } from '../models/user.model.js';

export const getChannelProfile = async (req, res) => {
    const { username } = req.params;
    if (!username?.trim()) {
        return res.status(400).json({ message: 'Username is required' });
    }

    const channelProfile = await User.Aggregate([
        {
            $match: { username: username?.toLowerCase() }
        },
        {
            $lookup: {
                from: 'subscriptions',
                localField: '_id',
                foreignField: 'channel',
                as: 'subscribers'
            }
        },
        {
            $lookup: {
                from: 'subscriptions',
                localField: '_id',
                foreignField: 'suscriber',
                as: 'susbcribedTo'
            }
        },
        {
            $addFields: {
                subscribersCount: {
                    $size: "$subscribers"
                },
                channelsSubscribedToCount: {
                    $size: "$subscribedTo"
                },
                isSubscribed: {
                    $cond: {
                        if: { $in: [req.user?._id, "$subscribers.subscriber"] },
                        then: true,
                        else: false
                    }
                }
            }
        }
    ]);

    res.status(200).json({ channelProfile: channelProfile[0] });
}


export const getWatchHistory = async (req, res) => {
    const userId = req.user?._id;
    if (!userId) {
        return res.status(400).json({ message: 'User must be logged in to view watch history' });
    }
    const watchHistory = await User.aggregate([
        {
            $match: { id: new mongoose.Types.ObjectId(userId) }
        },
        {
            $lookup: {
                from: 'videos',
                localField: 'watchHistory',
                foreignField: '_id',
                as: 'watchHistory',
                pipeline: [
                    {
                        $lookup: {
                            from: 'users',
                            localField: 'owner',
                            foreignField: '_id',
                            as: 'owner',
                            pipeline: [
                                {
                                    $project: {
                                        username: 1,
                                        email: 1,
                                        avatar: 1
                                    }
                                }]
                        }
                    },
                    {
                        addFields: {
                            owner: { $arrayElemAt: ["$owner", 0] }
                        }
                    }
                ]
            }
        }
    ]);
    res.status(200).json({ watchHistory: watchHistory[0] });
}