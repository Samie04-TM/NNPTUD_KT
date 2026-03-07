const express = require('express')
let router = express.Router()
let slugify = require('slugify')
let productSchema = require('../schemas/products')

router.get('/', async (req, res) => {
    try {
        let products = await productSchema.find({ isDeleted: false }).populate('category')
        res.send(products)
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
})

router.get('/:id', async (req, res) => {//req.params
    try {
        let product = await productSchema.findOne({ _id: req.params.id, isDeleted: false }).populate('category')
        if (!product) return res.status(404).send({ message: 'ID NOT FOUND' })
        res.send(product)
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.post('/', async (req, res) => {
    try {
        let newProduct = new productSchema({
            title: req.body.title,
            slug: slugify(req.body.title || '', { replacement: '-', lower: false, remove: undefined }),
            price: req.body.price,
            description: req.body.description,
            category: req.body.category,
            images: req.body.images
        })
        await newProduct.save()
        res.status(201).send(newProduct)
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.put('/:id', async (req, res) => {
    try {
        let updated = await productSchema.findByIdAndUpdate(req.params.id, req.body, { new: true })
        if (!updated) return res.status(404).send({ message: 'ID NOT FOUND' })
        res.send(updated)
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.delete('/:id', async (req, res) => {
    try {
        let product = await productSchema.findOne({ _id: req.params.id, isDeleted: false })
        if (!product) return res.status(404).send({ message: 'ID NOT FOUND' })
        product.isDeleted = true
        await product.save()
        res.send(product)
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

module.exports = router;