const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");
const mongoose = require("mongoose");
const Order = require("../models/order");
const Product = require("../models/product");
const { getRecommendations } = require("../controllers/analyticsController");

const originalOrderFind = Order.find;
const originalProductFind = Product.find;

afterEach(() => {
  Order.find = originalOrderFind;
  Product.find = originalProductFind;
});

const queryResult = (result) => ({
  sort() { return this; },
  limit() { return this; },
  populate() { return this; },
  then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); },
});

const createResponse = () => ({
  statusCode: 200,
  body: undefined,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

test("recommendations use featured products when the user has no orders", async () => {
  Order.find = () => queryResult([]);
  const product = { _id: new mongoose.Types.ObjectId(), name: "Knit Top" };
  Product.find = (filter) => {
    assert.deepEqual(filter, { stock: { $gt: 0 }, isFeatured: true });
    return queryResult([product]);
  };
  const res = createResponse();

  await getRecommendations(
    { query: {}, user: { _id: new mongoose.Types.ObjectId() } },
    res,
    (error) => { throw error; },
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.source, "catalog");
  assert.deepEqual(res.body.recommendations, [product]);
});

test("recommendations use categories from recent orders", async () => {
  const userId = new mongoose.Types.ObjectId();
  Order.find = () => queryResult([{ items: [{ product: { category: "Sweaters" } }] }]);
  const product = { _id: new mongoose.Types.ObjectId(), name: "Cardigan" };
  Product.find = (filter) => {
    assert.deepEqual(filter, {
      stock: { $gt: 0 },
      category: { $in: ["Sweaters"] },
    });
    return queryResult([product]);
  };
  const res = createResponse();

  await getRecommendations({ query: { limit: "4" }, user: { _id: userId } }, res, (error) => {
    throw error;
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.source, "catalog");
  assert.deepEqual(res.body.recommendations, [product]);
});

test("recommendation limit must be between 1 and 20", async () => {
  const res = createResponse();
  await getRecommendations(
    { query: { limit: "21" }, user: { _id: new mongoose.Types.ObjectId() } },
    res,
    (error) => { throw error; },
  );

  assert.equal(res.statusCode, 400);
});
