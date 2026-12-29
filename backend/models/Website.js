const mongoose = require("mongoose");

const websiteSchema = new mongoose.Schema({

    categories: {
        type: [String],
        required: true
    },

    siteUrl: {
        type: String,
        required: true
    },

    badge: {
        type: String,
        default: "WEBSITE"
    },

    number: {
        type: String,
        required: true
    },

    name: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },
    tags: {
        type: [String],
        default: []
    },
    image: {
    type: String,
    required: true
    },

    imagePublicId: {
        type: String,
        required: true
    }

}, {
    timestamps: true
});

const Website = mongoose.model("Website", websiteSchema);

module.exports = Website;