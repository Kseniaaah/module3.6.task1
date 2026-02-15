const { Schema, model } = require("mongoose");

const requestSchema = new Schema(
    {
        fullName: {
            type: String,
            required: true,
        },
        phone: {
            type: String,
            required: true,
        },
        problem: {
            type: String,
            default: "",
        },
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: false,
        },
    },
);

module.exports = model("Request", requestSchema);
