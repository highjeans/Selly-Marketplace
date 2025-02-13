
# Team 15 tech stack change proposal:

After carefully considering the default tech stack provided by the module team and (discussing with students who have used it in the past) I have decided that its flaws are not worth the benefits it provides. The overall reasoning behind the changes is as follows: taking more control of the exact nature of our codebase and leaning on experience. When the team fully understands the changes that are being made to the codebase they are far less likely to accidentally introduce bugs. This idea extends to a lesser extent to the change to the frontend.

## Backend: Java Springboot

JHipster is a code generation tool that generates both frontend code (by default using the Angular framework) and Springboot. Springboot JPA's "@Entity" annotation (and other related annotations) form a close mapping to JHipster's domain specific language meaning that one does not need JHipster to define an object relational model in a declarative manner and using annotations keeps the layout and structure of the database closer to the business logic. JHipster generates these annotations (as well as resource, services and more) automatically but it is only capable of totally overwriting existing source files. This is an extreme obstacle to agile development because a small change to the JDL file for the project would overwrite potentially very large amounts of business logic. Although this work is not lost permanently thanks to git however with large changes this recovery process can be incredibly complex, frustrating and time consuming. The process is more bearable with very careful git hygiene but one of the objects of the team is to use technical systems to reduce the potential for human error even if it requires more development effort in the short term.

The most extreme loss when JHipster is removed from the stack is the automatically generated accounts system, logging etc; however Vivan already has significant Springboot experience and is going to be responsible for replicating the required features in our new tech stack.

As Springboot is being taught in the lectures and labs already, it's not necessary for team members to do any additional learning or for any specific member of the team to be designated as someone to go to for help.

## Frontend: React Typescript

Our team has no existing experience with the Angular Typescript framework, however multiple members are already proficient (or at least experienced) with the React javascript framework. Unlike Angular, React does not require typescript however we have chosen to use typescript because a lack of safety puts the onus of ensuring that data is in the correct format onto the developers, meaning that the project is much more susceptible to human error.

Hux was responsible for the initial setup of the frontend project within the monorepo, then Freddy has become responsible replicating features present in the original given stack which aren't considered individual entities, such as the user system and authentication, to prepare it to be ready for collaboration and individual entities. This includes creating the layout, creating shared components and installing and configuring certain key libraries.

In the team, Freddy and Vivan are the most experienced with React and as such will be responsible for any issues with the stack out of scope of any individual entity, and they will teach or assist any team member unfamiliar with React who needs and wants help.

## Team Acknowledgement:

We acknowledge that all team members must contribute a "database entity oriented vertical feature of the app" to the project. We acknowledge and understand that by using a different tech stack teaching assistants will be able to provide less support than originally available.


1. <b>Hux</b>: I agree to this tech stack change and acknowledge the above.
1. <b>Vivan</b>: I agree to this tech stack change and acknowledge the above.
1. <b>Freddy</b>: I agree to this tech stack change and acknowledge the above.
1. <b>Muaz</b>: I agree to this tech stack change and acknowledge the above.
1. <b>Josh</b>: I agree to this tech stack change and acknowledge the above.
1. <b>Jamal</b>: I agree with the tech stack change, and acknowledge everything above.
1. <b>Sam</b>: I agree with the tech stack changes and acknowledge the above.
