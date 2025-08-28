import { ApiError } from "../utils/ApiError.js";
import { AsyncHandler } from "../utils/AsyncHandler.js";
import {User} from "../models/user.models.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const registerUser = AsyncHandler(async(req, res)=>{
    // Registration logic will be here
    //get the data from the req.body
    //check if all the data is present
    //check if the user is already present
    //if not present, hash the password
    //create the user in the database
    //send the response
    //if any error, send the error response

    const {name, username, email, password} = req.body
    if(!(name && username && email && password)){
        throw new  ApiError(400," All fields are required")
    }
    //check if the user is already present
    const existingUser = await User.findOne({$or:[{email}, {username}]})
    if(existingUser){
        throw new ApiError(409, "User already exists. Please login")
    }
    const user = await User.create({
        name, username, email, password
    })

    res.status(201).json(new ApiResponse(true, "User registered successfully", {    id:user._id,
        name:user.name,
        username:user.username,
        email:user.email
    }))
})

const loginUser = AsyncHandler(async(req, res)=>{
    // Login logic will be here
    //get the data from the req.body
    //check if all the data is present  
    //check if the user is present
    //if present, compare the password
    //if password matches, generate a token (JWT)
    //send the response
    //if any error, send the error response
    
    const {username, email, password} = req.body
    if(!( (username || email) && password)){
        throw new  ApiError(400," All fields are required")
    }
    const user = await User.findOne( {$or:[{email}, {username}]})
    if(!user){
        throw new ApiError(404, "User not found. Please register")
    }
    const isPasswordMatched = await user.comparePassword(password)
    if(!isPasswordMatched){
        throw new ApiError(401, "Please provide the correct password")

    }

      //generating access and refresh tokem
  const generateAccesTokenAndRefreshToken =async(userId)=>{
    try {
      const user = await User.findById(userId)
      const refreshToken= user.generateRefreshToken()
      const accessToken =user.generateAccessToken()

      user.refreshToken=refreshToken
      await user.save({validateBeforeSave: false}) //prevents the action of validating all the fields again

      return {refreshToken,accessToken}
      
    } catch (error) {
      throw new ApiError(500,"Something went wrong while generating the Tokens")
      
    }

  }

  const {accessToken,refreshToken}=await generateAccesTokenAndRefreshToken(user._id)

  const options ={
    httpOnly:true,
    secure:true,
    sameSite:"strict",
    
  }
  res.status(200)
  .cookie("refreshToken", refreshToken, options)
  .cookie("accessToken", accessToken, options)
  .json(
    new ApiResponse(
        200,
        "User logged in successfully",
        {
            id:user._id,
            name:user.name,
            username:user.username,
            email:user.email,
            
        }
    )
  )
    

})

const logoutUser = AsyncHandler(async(req, res)=>{
    //logic goes here
    //get refresh token from the cookie
    //if not present, throw error
    //if present, find the user with the refresh token
    //if user not found, throw error
    //if user found, remove the refresh token from the database
    //send the response

    const {refreshToken} = req.cookies

    if(!refreshToken){
        throw new ApiError(400, "Refresh token is required")
    }
    const user = await User.findOne({refreshToken})

    if(!user){
        throw new ApiError(400, "Invalid refresh token")
    }
    user.refreshToken = null
    await user.save({validateBeforeSave:false})

    res.status(200)
    .clearCookie("refreshToken",{
        httpOnly:true,
        secure:true,
        sameSite:"strict",
    })
    .clearCookie("accessToken",{
        httpOnly:true,
        secure:true,
        sameSite:"strict",
    })
    .json(new ApiResponse(true, "User logged out successfully", null))

})

export {registerUser, loginUser, logoutUser}
    