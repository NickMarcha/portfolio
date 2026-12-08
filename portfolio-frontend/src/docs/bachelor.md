---
title: "Live Video Bachelor's Project: README"
description: "Copy of the README from the private repository of my bachelor's project with Vizrt Bergen: SRT ingest and NDI restreaming."
project: bachelors-project
---

This is a copy of the README from the project's private GitHub repository. The setup and run instructions have been left out.

This project uses the [srt-live-transmit](https://github.com/Haivision/srt/blob/master/docs/apps/srt-live-transmit.md) component from the [SRT library](https://github.com/Haivision/srt) and
will require the library to be built on the system running the backend server.

## Configuration

Use Config files located at `backend\config.json` and `frontend\src\config.json` to configure connection between frontend,backend and coder.

CoderProfiles, LarixProfiles and Srt Connection parameters can be configured in `frontend\src\utils\profiles.ts`
<br>_(additional profiles require setup through Coder UI)_

## Frontend

#### StreamStartPanel

![StreamStartPanel](/docs/images/StreamStartPanel.png "StreamStartPanel")

Start a stream by pressing green arrow, default profile and startbehaviour are configurable in frontend config.

#### StreamRow

![StreamRow](/docs/images/StreamRow.png "StreamRow")

- Click to copy Name(NDI output) or Connection(SRT uri with params, mode is missing -> caller:default)
- First indicator: whether stream is started or not
- Second indicator: backend SLT connection to source and target
- Start
- Stop
- Edit (currently only NDI output name)
- Delete
- Open Larix shortcut for smartphones (needs Larix Broadcaster installed)
- QRCode: Click to enlarge or shrink (needs Larix Broadcaster installed)
  <br>_(Mouseover or longtap on mobile to see button explanation)_

### Class Diagram

![Frontend Class Diagram](/docs/images/frontend_diagram.png "Frontend Class Diagram")

### Backend

[Backend API Documentation](https://documenter.getpostman.com/view/10136250/TzRNDV4f)

#### Class Diagram

![Backend Class Diagram](/docs/images/backend_diagram.png "Backend Class Diagram")
