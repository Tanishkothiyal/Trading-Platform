const {model} = require('mongoose');

const {ProductsSchema} = require('../schemas/ProductsSchema');

const ProductsModel = model('Product',ProductsSchema);

module.exports = {ProductsModel};