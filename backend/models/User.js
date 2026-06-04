import mongoose from "mongoose";

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: false,
        unique: true,
        sparse: true
    },
    phone: {
        type: String,
        required: false,
        unique: true,
        sparse: true
    },
    password: {
        type: String,
        required: function () {
            return this.authProvider !== "google";
        }
    },
    authProvider: {
        type: String,
        enum: ["local", "google"],
        default: "local"
    },
    googleId: {
        type: String
    }
},{
    timestamps: true
});

// Ensure at least one of email or phone is present
// userSchema.pre('validate', async function (next) {
//     if (!this.email && !this.phone) {
//         this.invalidate('email', 'Either email or phone is required');
//     }
//     next();
// });

export default mongoose.models.User || mongoose.model('User', userSchema);
