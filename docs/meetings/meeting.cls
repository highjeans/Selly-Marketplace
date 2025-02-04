% Declare Class
\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{meeting}[2025-01-27 Class for Team 15 meeting minutes]
\LoadClass[a4paper, 12pt]{article}
\pagenumbering{arabic}

% UK English
\RequirePackage[british]{babel}

% Load info from user
\RequirePackage{xkeyval}
\DeclareOptionX{meeting-number}{\newcommand{\meetno}[0]{#1}}
\DeclareOptionX{location}{\newcommand{\location}[0]{#1}}
\DeclareOptionX{meeting-lead}{\newcommand{\lead}[0]{#1}}
\DeclareOptionX{note-taker}{\newcommand{\notetaker}[0]{#1}}
\DeclareOptionX{attendees}{\newcommand{\attendees}[0]{#1}}
\DeclareOptionX{ext-attendees}{\newcommand{\extatendees}[0]{#1}}
\DeclareOptionX{next-datetime}{\newcommand{\nextdatetime}[0]{#1}}
\DeclareOptionX{next-location}{\newcommand{\nextloc}[0]{#1}}

% Defaults
\ProcessOptionsX

% Edit layout of title
\RequirePackage{titling}

% Page margins
\RequirePackage[margin=1in]{geometry}

% Indents in descriptive lists
\RequirePackage{enumitem}

\newenvironment{meeting}{
    \begin{document}
    \setlength{\droptitle}{-5em}
    \posttitle{\par\end{center}\vspace{-3em}}
    \title{Minutes for meeting \meetno{}:}
    \maketitle
    \section*{Meeting Details:}
    \textbf{Meeting Lead: }\lead{}, \textbf{Note Taker: }\notetaker{}\\
    \textbf{Held at: }\location{}\\
    \textbf{Attendees: }\attendees{}\\
    \textbf{External Attendees: }\extatendees{}\\
}{
    \vspace{2\baselineskip}\textbf{Next Meeting: }\nextdatetime{} at \nextloc{}
    \end{document}
}

\newcommand{\action}[1]{\item[\textbf{#1:}]}

\newenvironment{agenda}{\section*{Meeting Agenda:}\begin{itemize}}{\end{itemize}}
\newenvironment{update}{\section*{Updates on Actions:}\begin{description}[labelindent=18pt]}{\end{description}}
        \newenvironment{actions}{\section*{New Actions:}\begin{description}[labelindent=18pt]}{\end{description}}
\newenvironment{timesheets}{\section*{Time sheets signed off and Feedback:}\begin{description}[labelindent=18pt]}{\end{description}}
