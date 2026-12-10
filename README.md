# MovieTrak

## Setup

this builds the project and installs all npm modules
``` bash 
npm install && npm run build 
```
to run:

``` bash
npm start
```
or 
``` bash
npm run dev
```
and in another terminal
``` bash
npm run client:dev
```

# Render URL

https://web-dev-final-1.onrender.com/my-movies

# Reflection

For my project I decided to use Vite as my frontend, and i made a simple api using express. 

## Schemas

### movies

| id | user_id | tmdb_id | title | release_year | poster_url | overview | status | notes | created_at | 
|-|-|-|-|-|-|-|-|-|-|
| int | int | str | str | int | str | str | str | str | datetime | 

### users

| id | email | passeword | created_at |
|-|-|-|-|
| int | str | str | datetime |

## challenges

The hardest part for me was probably the Auth stuff, as I hadnt done any of the session store stuff. I learned a lot doing the authentication system. Most of this stuff i had done before in previous assignments. 

## Learning Outcomes 

I see that its not very easy to do everything on your own, and I think it would be easier with a team. 

## Future Work

I could add a recommended section, a system that reminds people when a movie they have on their plan to watch releases, and I would probably fix the bug where it sends you to the my movie page when u reload at any other page. 

