const express = require('express');
let router = express.Router();
let userSchema = require('../schemas/users');
const bcrypt = require('bcrypt');

// 1) Get all users, query by username (includes)
router.get('/', async (req, res) => {
    try {
        let query = { isDeleted: false };
        if (req.query.username) {
            query.username = { $regex: req.query.username, $options: 'i' };
        }
        let users = await userSchema.find(query).populate('role');
        // remove password from response
        let safe = users.map(u => {
            let o = u.toObject();
            delete o.password;
            return o;
        });
        res.send(safe);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// 1) Get user by ID
router.get('/:id', async (req, res) => {
    try {
        let user = await userSchema.findOne({ _id: req.params.id, isDeleted: false }).populate('role');
        if (!user) {
            return res.status(404).send({ message: "User NOT FOUND" });
        }
        let o = user.toObject();
        delete o.password;
        res.send(o);
    } catch (error) {
        res.status(404).send({ message: "something went wrong" });
    }
});

// 1) Create user
router.post('/', async (req, res) => {
    try {
        // hash password before save
        if (req.body.password) {
            req.body.password = await bcrypt.hash(req.body.password, 10);
        }
        let newUser = new userSchema(req.body);
        await newUser.save();
        let o = newUser.toObject();
        delete o.password;
        res.status(201).send(o);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// 1) Update user
router.put('/:id', async (req, res) => {
    try {
        // hash password if provided
        if (req.body.password) {
            req.body.password = await bcrypt.hash(req.body.password, 10);
        }
        let user = await userSchema.findOneAndUpdate(
            { _id: req.params.id, isDeleted: false },
            req.body,
            { new: true }
        ).populate('role');
        if (!user) {
            return res.status(404).send({ message: "User NOT FOUND" });
        }
        let o = user.toObject();
        delete o.password;
        res.send(o);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// 1) Soft delete user
router.delete('/:id', async (req, res) => {
    try {
        let user = await userSchema.findOne({ _id: req.params.id, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "User NOT FOUND" });
        }
        user.isDeleted = true;
        await user.save();
        res.send({ message: "User soft deleted successfully" });
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// 2) Post /enable
router.post('/enable', async (req, res) => {
    try {
        const { email, username } = req.body;
        let user = await userSchema.findOne({ email, username, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "User not found with matching email and username" });
        }
        user.status = true;
        await user.save();
        let o = user.toObject();
        delete o.password;
        res.send({ message: "User status set to true", user: o });
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// 3) Post /disable
router.post('/disable', async (req, res) => {
    try {
        const { email, username } = req.body;
        let user = await userSchema.findOne({ email, username, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "User not found with matching email and username" });
        }
        user.status = false;
        await user.save();
        let o = user.toObject();
        delete o.password;
        res.send({ message: "User status set to false", user: o });
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

module.exports = router;
