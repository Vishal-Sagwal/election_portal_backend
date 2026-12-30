const mongoose = require('mongoose')

const userSchema = new mongoose.Schema(
    {
        name: {
            type : String,
            required : true
        },
        email: {
            type : String,
            unique: true,
            required: true,
            lowercase: true
        },
        password: {
            type: String,
            required: true
        },
        role: {
            type: String,
            enum: ["admin", "user"], 
            default: "user"
        },
        hasVoted: {
            type: Boolean,
            default: false
        },
        votedFor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Candidate",
            default: null
        }
    },
    {timestamps: true}
)


module.exports = mongoose.model('User', userSchema)