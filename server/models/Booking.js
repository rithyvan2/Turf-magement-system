const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
{
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },

    turf:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Turf",
        required:true
    },

    bookingDate:{
        type:String,
        required:true
    },

    // Multiple time slots
    timeSlots:[
        {
            type:String,
            required:true
        }
    ],

    hours:{
        type:Number,
        default:1
    },

    totalAmount:{
        type:Number,
        required:true
    },

    status:{
        type:String,
        enum:["Pending","Confirmed","Cancelled","Completed"],
        default:"Confirmed"
    }

},
{
    timestamps:true
});

// Prevent duplicate active bookings for the same turf, date, and slot
bookingSchema.index(
  { turf: 1, bookingDate: 1, timeSlots: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $ne: "Cancelled" } },
  }
);

module.exports=mongoose.model("Booking",bookingSchema);