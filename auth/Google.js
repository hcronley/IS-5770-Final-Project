const passport = require("passport");
const GoogleStrategy = require("passport-google-oidc");
const postgres = require("../app-data-source");
const UserRepo = postgres.getRepository("User");
const FedRepo = postgres.getRepository("FederatedIdentity");

passport.use(new GoogleStrategy({
    clientID: process.env['GOOGLE_CLIENT_ID'],
    clientSecret: process.env['GOOGLE_SECRET'],
    callbackURL: '/auth/google',
    scope: ['profile']
}, async function verify(issuer, profile, cb) {
    try {
        // Search for a using provided credentials
        const row = await FedRepo.findOneBy({ provider: issuer, subject: profile.id });
        if (!row) {
            // If the credentials don't match anyone, set up a new user
            const newUser = UserRepo.create();
            newUser.name = profile.displayName;
            const user = await UserRepo.save(newUser);

            // Tie the new credentials to the new user and save
            const fedId = FedRepo.create();
            fedId.provider = issuer;
            fedId.subject = profile.id;
            fedId.user = user;
            await FedRepo.save(fedId);

            // Create the user object and sign them in.
            const signedInUser = {
                id: user.id,
                name: profile.displayName
            };
            return cb(null, signedInUser);
        } else {
            // If the user exists, log them in
            return cb(null, row.user);
        }
    } catch (err) {
        return cb(err)
    }
}));

// Set up passport to be able to save the user in the session store
passport.serializeUser(function (user, cb) {
    process.nextTick(function () {
        cb(null, { id: user.id, username: user.username, name: user.name });
    });
});

// Set up passport to read users from the session store.
passport.deserializeUser(function (user, cb) {
    process.nextTick(function () {
        return cb(null, user);
    });
});