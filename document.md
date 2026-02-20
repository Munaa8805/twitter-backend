API Endpoints
Auth (/api/v1/auth)
Method	Endpoint	Description
POST	/register	Register (name, email, password)
POST	/login	Login
GET	/logout	Logout
GET	/user	Current user (protected)
Users (/api/v1/users)
Method	Endpoint	Description
GET	/name/:username	Get user by name
GET	/:id	Get user by ID
PUT	/:id	Update profile (protected)
DELETE	/:id	Delete user (protected)
Tweets (/api/v1/tweets)
Method	Endpoint	Description
GET	/explore	Global feed (paginated)
GET	/timeline/feed	Timeline (protected)
GET	/user/:userId	Tweets by user (paginated)
GET	/:id	Single tweet
GET	/:id/replies	Replies (paginated)
POST	/	Create tweet (protected)
PUT	/:id	Update tweet (protected)
DELETE	/:id	Delete tweet (protected)
POST	/:id/retweet	Retweet (protected)
POST	/:id/quote	Quote tweet (protected)
Likes (/api/v1/likes)
Method	Endpoint	Description
POST	/:id	Like tweet (protected)
DELETE	/:id	Unlike tweet (protected)
GET	/:id/check	Check if liked (protected)
GET	/:id/users	Users who liked (paginated)
Follow (/api/v1/follow)
Method	Endpoint	Description
POST	/:id	Follow user (protected)
DELETE	/:id	Unfollow user (protected)
GET	/:id/following	Users they follow
GET	/:id/followers	Followers
GET	/:id/check	Check if following (protected)
Setup
Add a .env file with:
MONGO_URI – MongoDB connection string
JWT_SECRET – Secret for JWT signing
Start the server:
   npm run dev
Protected routes require Authorization: Bearer <token> or the twitter_token cookie. Paginated endpoints support ?page=1&limit=20.