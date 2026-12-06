import mongoose from "mongoose";
const cartItemsSchema=new mongoose.Schema({
    product:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Product",
        required:true,
        uniqure:true
    },
    quantity:{
        type:Number,
        required:true,
        min:1,
        default:1
    },
},
{
    _id:false,
}
)


const cartSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
        unique:true,
    },
    items:[cartItemsSchema],
    
},{
    timestamps:true
});

const cartModel=mongoose.model("Cart",cartSchema);
export default cartModel;
