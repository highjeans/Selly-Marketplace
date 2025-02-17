
# Team 15 tech stack change proposal:

After carefully considering the default tech stack provided by the module team and (discussing with students who have used it in the past) I have decided that its flaws are not worth the benefits it provides. The overall reasoning behind the changes is as follows: taking more control of the exact nature of our codebase and leaning on experience. When the team fully understands the changes that are being made to the codebase they are far less likely to accidentally introduce bugs. This idea extends to a lesser extent to the change to the frontend.

## Backend: Java Springboot

JHipster is a code generation tool that generates both frontend code (by default using the Angular framework) and Springboot. Springboot JPA's "@Entity" annotation (and other related annotations) form a close mapping to JHipster's domain specific language meaning that one does not need JHipster to define an object relational model in a declarative manner and using annotations keeps the layout and structure of the database closer to the business logic. JHipster generates these annotations (as well as resource, services and more) automatically but it is only capable of totally overwriting existing source files. This is an extreme obstacle to agile development because a small change to the JDL file for the project would overwrite potentially very large amounts of business logic. Although this work is not lost permanently thanks to git however with large changes this recovery process can be incredibly complex, frustrating and time consuming. The process is more bearable with very careful git hygiene but one of the objects of the team is to use technical systems to reduce the potential for human error even if it requires more development effort in the short term.

The most extreme loss when JHipster is removed from the stack is the automatically generated accounts system, logging etc; however Vivan already has significant Springboot experience and is going to be responsible for replicating the required features in our new tech stack. Currently, signing up for a new account works, and users are able to activate their account with a new code, however emailing the user with is activation code is not complete yet and is planned to be completed soon.

As Springboot is being taught in the lectures and labs already, it's not necessary for team members to do any additional learning or for any specific member of the team to be designated as someone to go to for help.

## Frontend: React TypeScript

Our team has no existing experience with the Angular Typescript framework, however multiple members are already proficient (or at least experienced) with the React javascript framework. Unlike Angular, React does not require typescript however we have chosen to use typescript because a lack of safety puts the onus of ensuring that data is in the correct format onto the developers, meaning that the project is much more susceptible to human error.

Hux was responsible for the initial setup of the frontend project within the monorepo, then Freddy has become responsible replicating features present in the original given stack which aren't considered individual entities, such as the user system and authentication, to prepare it to be ready for collaboration and individual entities. This includes creating the layout, creating shared components and installing and configuring certain key libraries.

In the team, Freddy and Vivan are the most experienced with React and as such will be responsible for any issues with the stack out of scope of any individual entity, and they will teach or assist any team member unfamiliar with React who needs and wants help.

## CI/CD and Public VM Deployment

The CI/CD pipeline is being built my Muaz, and he will get the deployment setup in a public VM. Currently, it works without using a self-hosted runner, however this was tested in a separate repository as the provided repository has github actions disabled. This will be fully complete soon once the provided repository enables github actions, and once instructions are provided on how to make a VM for the deployment of this project. Evidence of this is part of the screenshots provided in the submitted zip file.

## Containerisation

The Docker containers are currently being built by Hux. The containers work and are ready for deployment, however there are a few issue with them. For the database, the current container will lose all data once it shuts down, which is not ideal in a production environment. There are two things to make this better: 1. Have a migration tool to automatically update the database to have the right tables, relationships, and data; or 2. Use a docker volume to keep the data between runs. Either way, both will need to be done together to ease deployment. There is some work done to try and get the migration tool, Liquibase, and the docker volume will be blocked until Liquibase is setup and working properly. Evidence of this is part of the screenshots provided in the submitted zip file.

## Build Tools

The build tools for the frontend is [Vite](https://vite.dev) for bundling the react app and [Bun](https://bun.sh) as a replacement to npm, while the build tool for the backend is [Maven](https://maven.apache.org/). As JHipster uses both Maven and npm, and bun is an alternative to npm, we will be using almost the same build tools as JHipster. However, bun is much faster than npm in most places, which is why we decided to use it over npm. Evidence of this is part of the screenshots provided in the submitted zip file.

## Server-Based Database
We will be using PostgreSQL as our database, as everyone in the team has used it as part of a previous module of the course. When deploying, PostgreSQL will be inside the docker network along with our frontend and backend containers. Evidence of this is part of the screenshots provided in the submitted zip file.

## Team Acknowledgement:

We acknowledge that all team members must contribute a "database entity oriented vertical feature of the app" to the project. We acknowledge and understand that by using a different tech stack teaching assistants will be able to provide less support than originally available.


1. <b>Hux</b>: I agree to this tech stack change and acknowledge the above.
1. <b>Vivan</b>: I agree to this tech stack change and acknowledge the above.
1. <b>Freddy</b>: I agree to this tech stack change and acknowledge the above.
1. <b>Muaz</b>: I agree to this tech stack change and acknowledge the above.
1. <b>Josh</b>: I agree to this tech stack change and acknowledge the above.
1. <b>Jamal</b>: I agree with the tech stack change, and acknowledge everything above.
1. <b>Sam</b>: I agree with the tech stack changes and acknowledge the above.
