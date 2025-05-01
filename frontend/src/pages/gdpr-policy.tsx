import { Link } from 'react-router';

function GDPRPolicy() {
    return (
        <div>
            <h1 className="text-secondary-2 text-xl font-bold">
                Selly Marketplace Privacy Policy
            </h1>
            <p className="text-secondary-1">
                Team 15, a student team working on a university project, is
                committed to protecting your privacy. This policy explains how
                we collect, use, and store the personal data you provide while
                using our app or interacting with our team.
            </p>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">Topics:</h2>
            <ul className="text-secondary-1 ml-4 list-disc">
                <li>What data do we collect?</li>
                <li>How do we collect your data?</li>
                <li>How will we use your data?</li>
                <li>How do we store your data?</li>
                <li>Your data protection rights</li>
                <li>Changes to our privacy policy</li>
                <li>How to contact us</li>
            </ul>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                What data do we collect?
            </h2>
            <p className="text-secondary-1">
                Team 15 collects the following data:
            </p>
            <ul className="text-secondary-1 ml-4 list-disc">
                <li>
                    Personal identification information: your email address and
                    additionally any contact information you choose to display
                    on your profile.
                </li>
                <li>
                    Any public interaction with the app, (for example: reviews
                    you leave or items you list).
                </li>
                <li>
                    Conversations using the messaging feature. All messages are
                    "End to end encrypted" meaning that only you and the
                    intended recipient can read them. We are unable to read any
                    conversation data we store for you.
                </li>
                <li>Feedback you provide through any feedback forms.</li>
            </ul>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                How do we collect your data?
            </h2>
            <p className="text-secondary-1">We collect data when you:</p>
            <ul className="text-secondary-1 ml-4 list-disc">
                <li>Register with Selly Marketplace</li>
                <li>
                    Interact with our services, no data is collected passively.
                </li>
                <li>Submit feedback to us through a feedback form.</li>
            </ul>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                How will we use your data?
            </h2>
            <ul className="text-secondary-1 ml-4 list-disc">
                <li>
                    Team 15 collects data for user feedback data in order to
                    improve the functionality and user experience of Selly
                    Marketplace.
                </li>
                <li>
                    We also collect any usage data necessary to provide the
                    features of the app. For example we store any offers you
                    make or items you save.
                </li>
                <li>
                    No passive usage data is collected and your personal
                    information is not used to provide any recommendation or
                    advertising features.
                </li>
            </ul>
            <p className="text-secondary-1 mt-2">
                We will not share your data with third parties outside our
                project unless required by the university for evaluation or
                compliance.
            </p>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                How do we store your data?
            </h2>
            <p className="text-secondary-1">
                Team 15 securely stores your data using university-approved
                tools and services, such as:
            </p>
            <ul className="text-secondary-1 ml-4 list-disc">
                <li>Cloud-hosted cloud services with encrypted storage</li>
                <li>Restricted access to project repositories and databases</li>
            </ul>
            <p className="text-secondary-1 mt-2">
                Data will be retained for the duration of the project module and
                deleted upon completion.
            </p>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                Your data protection rights
            </h2>
            <p className="text-secondary-1">
                As a user, you are entitled to the following rights:
            </p>
            <ul className="text-secondary-1 ml-4 list-disc">
                <li>
                    <strong>Right to access</strong>: Request a copy of your
                    data
                </li>
                <li>
                    <strong>Right to rectification</strong>: Request corrections
                    to inaccurate data
                </li>
                <li>
                    <strong>Right to erasure</strong>: Request deletion of your
                    data under certain conditions
                </li>
                <li>
                    <strong>Right to restrict processing</strong>: Request
                    limitations on how your data is used
                </li>
                <li>
                    <strong>Right to object</strong>: Object to specific uses of
                    your data
                </li>
                <li>
                    <strong>Right to data portability</strong>: Request transfer
                    of your data to another service
                </li>
            </ul>
            <p className="text-secondary-1 mt-2">
                To exercise any of these rights, contact us at the details
                provided below.
            </p>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                Changes to our privacy policy
            </h2>
            <p className="text-secondary-1">
                Team 15 regularly reviews this privacy policy to ensure
                compliance and accuracy. Updates will be shared in-app. This
                policy was last updated on the 1st of May 2025.
            </p>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                How to contact us
            </h2>
            <p className="text-secondary-1">
                If you have questions about this privacy policy or your data,
                contact us via:
            </p>
            <ul className="text-secondary-1">
                <li>
                    <strong>Official Email</strong>:
                    thesellymarketplace@gmail.com
                </li>
                <li>
                    <strong>Team Members</strong>:
                    <ul className="ml-4 list-disc">
                        <li>Hux L: hxl407&#64;student.bham.ac.uk</li>
                        <li>Frederick S: fxs309&#64;student.bham.ac.uk</li>
                        <li>Vivan W: vxw397&#64;student.bham.ac.uk</li>
                        <li>Tahasin M: txm245&#64;student.bham.ac.uk</li>
                        <li>Joshua R: jxr133&#64;student.bham.ac.uk</li>
                        <li>Jamal B: jxb1498&#64;student.bham.ac.uk</li>
                        <li>Sam A: sxa1832&#64;student.bham.ac.uk</li>
                    </ul>
                </li>
            </ul>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                Contact the appropriate authority
            </h2>
            <p className="text-secondary-1">
                If you wish to report a complaint or feel that Team 15 has not
                addressed your concern satisfactorily, you may contact the
                Information Commissioner’s Office (ICO):
            </p>
            <ul className="text-secondary-1 ml-4 list-disc">
                <li>
                    Website:
                    <Link
                        to="https://ico.org.uk"
                        className="text-secondary-2 hover:text-secondary-1 ml-1 hover:underline"
                    >
                        https://ico.org.uk
                    </Link>
                </li>
                <li>Phone: 0303 123 1113</li>
                <li>
                    Address: Information Commissioner’s Office, Wycliffe House,
                    Water Lane, Wilmslow, Cheshire, SK9 5AF
                </li>
            </ul>
        </div>
    );
}

export default GDPRPolicy;
