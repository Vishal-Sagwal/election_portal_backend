const mongoose = require('mongoose')

const partySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true
        },
        symbol: {
            type: String,
        },
        color: {
            type: String,
            default: '#888888'
        },
        founded: {
            type: String
        },
        description: {
            type: String
        }
    },
    {timestamps: true}
)


module.exports = mongoose.model('Party', partySchema)