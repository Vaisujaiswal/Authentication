import jwt from "jsonwebtoken";

const userAuth = async(req,res,next) => {

    const {token} = req.cookies;

    if(!token){
        return res.json({success: false, message: 'Not Autherized login again'})
    }

    try {

        const tokenDecode = jwt.verify(token, process.env.JWT_SECRET)

        if(tokenDecode.id){
            req.user = {id:tokenDecode.id}
            next()
        }else{
            return res.json({success: false, message: 'Not Autherized login again'})
        }

        
        
    } catch (error) {
        return res.json({success: false, message: error.message})
    }
}

export default userAuth;