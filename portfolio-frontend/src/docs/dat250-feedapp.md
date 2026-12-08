---
title: "DAT250 FeedApp: README"
description: "Copy of the README from the private repository of FeedApp, a polling app made as a group project in DAT250 at HVL in autumn 2022."
project: school-assignments
---

This is a copy of the README from the project's private GitHub repository. The Docker run commands have been left out.

Studentgroup 2 - autumn 2022 - FeedApp - Mads Bårvåg Nesse, Nicolas Marchant Mjøs, Jørn-Are Flaten

## Tech Stack

![Tech stack diagram](/docs/images/dat250-feedapp-TechStackDiagram.png)

## Progress (as of 31.10.2022)

### Prototype requirements

1. ✅The application must have a web front-end for users to
   interact with the application using a browser - DONE

2. ✅The application must implement business logic for
   processing of polls, votes, users, ... - DONE

3. ✅A REST API exposing (a suitable subset of) the business
   logic must be provided - DONE

4. ✅Polls, voter, users,... must be persistently stored in a
   relational database - DONE

5. ✅ A voting and display device (virtual or physical) must be
   implemented and communicate with the business logic - DONE

6. ✅Results / outcome of polls must be published to a publish-
   subscribe messaging system - DONE

7. ✅The events of starting and closing of a poll with suitable
   information must be published to dweet.io via REST - DONE

8. ✅An analytics component must be implementing subscribing
   to polls and storing results in a NoSQL database - DONE

9. ✅Security aspects of the application must be considered
   (confidentiality, authentication, authorization ,...) - DONE

10. ⏳The application must be cloud deployable
    – but not a requirements that it has been deployed - IN PROGRESS
    _ We are using docker for most of the different
    components which should make it relatively easy to deploy it in a
    _ Some additional work required for some of the components

## Architecture

![Architecture](/docs/images/dat250-feedapp-Architecture.png)

## Technology stack:

### Backend

- spring boot
- java 11
- postgresql

### Libraries

- maven
- lombok
- jackson
- RestAssured
- JUnit 5
- Mockito
- MockMVC

### Authentication

- keycloak
- spring security

### Frontend

- Angular.js
- Typescript

### Analytics component

- RabbitMq
- MongoDB

### Other

- Git - GitHub
- GitHub actions
- swagger
- Postman
- docker
