// Routes for menu-related endpoints, communicates with the associated queries and handles any errors that may occur
import { Router } from 'express';
import {
    addReward,
    updateReward,
    getRewardCostByID,
    getRewardCostByName,
    getAllRewards,
    deleteReward,

    addNewProfile,
    addPoints,
    getProfilePointTotal,
    getProfileIDByPhone,
    getProfileByPhone,
    updateProfile,
    getAllProfiles,
    deleteProfile
} from '../queries/rewards.js';

import pool from '../db.js';
// import { deleteReward } from '../../frontend/src/api.js';

const router = Router();


router.get('/phoneid/:phone_number', async (req, res) => {
    const { phone_number } = req.params;
    res.json(await getProfileIDByPhone(phone_number));
})


router.get('/pointtotal/:phone_number', async (req, res) => {
    const { phone_number } = req.params;
    res.json(await getProfilePointTotal(phone_number));
})

// add points
router.put('/addpoints/:phone_number', async (req, res) => {    
    const drink_count = req.body.drink_count || 0;
    const topping_count = req.body.topping_count || 0;
    try {
        await addPoints(req.params.phone_number, drink_count, topping_count);
        res.json({ success: true });
    } catch (err) {
        console.error('Error updating drink:', err);
        res.status(500).json({ error: 'Failed to update drink' });
    }
});

// new profile
router.post('/newprofile/:phone_number', async (req, res) => {
    const { phone_number } = req.params;
    res.json(await addNewProfile(phone_number));

});

router.get('/allprofiles', async (req, res) => {
    try {
        res.json(await getAllProfiles());
    }
    catch (err) {
        console.error('Error fetching profiles:', err);
        res.status(500).json({ error: 'Failed to fetch profiles' });
    }
});

// update profile
router.put('/updateprofile/:id', async (req, res) => {    
    try {
        await updateProfile(req.params.id, req.body);
        res.json({ success: true });
    } catch (err) {
        console.error('Error updating profile:', err);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// delete profile
router.delete('/deleteprofile/:id', async (req, res) => {
    try {
        await deleteProfile(req.params.id);
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting profile:', err);
        res.status(500).json({ error: 'Failed to delete profile' });
    }
});


router.get('/profile/:phone_number', async (req, res) => {
    try {
        res.json(await getProfileByPhone(req.params.phone_number));
    }
    catch (err) {
        console.error('Error fetching profile:', err);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});



/// END OF PROFILE FUNCTIONS


// new reward
router.post('/addreward', async (req, res) => res.json(await addReward(req.body)));

// update reward
router.put('/updatereward/:id', async (req, res) => {    
    try {
        await updateReward(req.params.id, req.body);
        res.json({ success: true });
    } catch (err) {
        console.error('Error updating reward:', err);
        res.status(500).json({ error: 'Failed to update reward' });
    }
});

// get reward cost by ID
router.get('/costbyid/:id', async (req, res) => {
    const { id } = req.params;
    res.json(await getRewardCostByID(id));
});

// get reward cost by name
router.get('/costbyname/:name', async (req, res) => {
    const { name } = req.params;
    res.json(await getRewardCostByName(name));
});

router.get('/allrewards', async (req, res) => {
    try {
        res.json(await getAllRewards());
    }
    catch (err) {
        console.error('Error fetching rewards:', err);
        res.status(500).json({ error: 'Failed to fetch rewards' });
    }
});

router.delete('/deletereward/:id', async (req, res) => {
    try{
        await deleteReward(req.params.id);
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting reward:', err);
        res.status(500).json({ error: 'Failed to delete reward' });
    }
});

export default router;
