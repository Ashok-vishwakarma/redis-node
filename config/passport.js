const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
// Pasport Oauth2.0 strategy /

passport.use(
    new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL
    },
        async (accessToken, refreshToken, profile, done) => {
            console.log('Google Profile:', profile);
            // You can store user info in DB here
            const user = {
                googleId: profile.id,
                name: profile.displayName,
                email: profile.emails?.[0]?.value
            };
            return done(null, user);
        })
)

// Session serialize/deserialize
passport.serializeUser((user, done) => {
    done(null, user);
});
passport.deserializeUser((user, done) => {
    done(null, user);
});

module.exports = passport