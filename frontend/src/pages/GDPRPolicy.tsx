import { Link } from 'react-router';

function GDPRPolicy() {
    return (
        <div>
            <h1 className="text-secondary-2 text-xl font-bold">
                Team 15 Privacy Policy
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
                Team 15 may collect the following data:
            </p>
            <ul className="text-secondary-1 ml-4 list-disc">
                <li>
                    Personal identification information (e.g. email address)
                </li>
                <li>
                    User interactions with our app (e.g., feature usage,
                    preferences)
                </li>
                <li>Technical data (e.g., device type, IP address)</li>
            </ul>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                How do we collect your data?
            </h2>
            <p className="text-secondary-1">We collect data when you:</p>
            <ul className="text-secondary-1 ml-4 list-disc">
                <li>Use or register within our app</li>
                <li>
                    Provide feedback or report issues via in-app forms or email
                </li>
                <li>
                    Interact with our app, which may use cookies or similar
                    technologies
                </li>
            </ul>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                How will we use your data?
            </h2>
            <p className="text-secondary-1">Team 15 collects your data to:</p>
            <ul className="text-secondary-1 ml-4 list-disc">
                <li>
                    Improve the functionality and user experience of the app
                </li>
                <li>Communicate important updates or respond to feedback</li>
                <li>Analyze app usage to enhance project development</li>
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
                policy was last updated on the 31st of January 2025.
            </p>

            <h2 className="text-secondary-2 mt-4 text-lg font-bold">
                How to contact us
            </h2>
            <p className="text-secondary-1">
                If you have questions about this privacy policy or your data,
                contact us via:
            </p>
            <ul className="text-secondary-1">
                <li>Team Members:</li>
                <ul className="ml-4 list-disc">
                    <li>Student 1: hxl407&#64;student.bham.ac.uk</li>
                    <li>Student 2: fxs309&#64;student.bham.ac.uk</li>
                    <li>Student 3: student3&#64;student.bham.ac.uk</li>
                    <li>Student 4: student4&#64;student.bham.ac.uk</li>
                    <li>Student 5: student5&#64;student.bham.ac.uk</li>
                    <li>Student 6: student6&#64;student.bham.ac.uk</li>
                    <li>Student 7: student7&#64;student.bham.ac.uk</li>
                </ul>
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
