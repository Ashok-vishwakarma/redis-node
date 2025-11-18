const express = require("express");
const router = express.Router()

const { login, signUp , callBackUrlFromGoogle , OAuthLogin , loginbtn} = require("../controllers/loginController")



router.route('/login').post(login);
// navigate btn
router.route('/loginbtnOauth').get(loginbtn);
//verify
router.route('/OAuthlogin').get(OAuthLogin);
//callBack
router.route('/home').get(callBackUrlFromGoogle)
router.route('/signup').post(signUp);

module.exports = router 