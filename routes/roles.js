const express = require('express');
let router = express.Router();
let roleSchema = require('../schemas/roles');
let userSchema = require('../schemas/users');

// 1) Get all roles
router.get('/', async (req, res) => {
    try {
        let roles = await roleSchema.find({ isDeleted: false });
        res.send(roles);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// 1) Get role by ID
router.get('/:id', async (req, res) => {
    try {
        let role = await roleSchema.findOne({ _id: req.params.id, isDeleted: false });
        if (!role) {
            return res.status(404).send({ message: "Role NOT FOUND" });
        }
        res.send(role);
    } catch (error) {
        res.status(404).send({ message: "something went wrong" });
    }
});

// 1) Create role
router.post('/', async (req, res) => {
    try {
        let newRole = new roleSchema(req.body);
        await newRole.save();
        res.status(201).send(newRole);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// 1) Update role
router.put('/:id', async (req, res) => {
    try {
        let role = await roleSchema.findOneAndUpdate(
            { _id: req.params.id, isDeleted: false },
            req.body,
            { new: true }
        );
        if (!role) {
            return res.status(404).send({ message: "Role NOT FOUND" });
        }
        res.send(role);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// 1) Soft delete role
router.delete('/:id', async (req, res) => {
    try {
        let role = await roleSchema.findOne({ _id: req.params.id, isDeleted: false });
        if (!role) {
            return res.status(404).send({ message: "Role NOT FOUND" });
        }
        role.isDeleted = true;
        await role.save();
        res.send({ message: "Role soft deleted successfully" });
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// 4) Get all users with role id
router.get('/:id/users', async (req, res) => {
    try {
        let users = await userSchema.find({ role: req.params.id, isDeleted: false }).populate('role');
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

module.exports = router;
