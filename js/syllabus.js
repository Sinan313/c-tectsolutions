// Course outlines in plain English. Each module is [title, weeks, topics]; weeks add up to the course length.
window.CTECH_SYLLABUS = {
    'digital-marketing': {
        audience: 'Beginners, small business owners and students who want to promote something online.',
        needs: 'A phone or computer and basic internet skills. No marketing experience.',
        outcomes: ['Choose the right audience', 'Plan content and social media posts', 'Help a page appear in search', 'Run a small advert and read the results'],
        modules: [
            ['Marketing basics', 2, ['What marketing is', 'Finding your customer', 'Setting a clear goal']],
            ['Content writing', 2, ['Headlines', 'Posts and short videos', 'A content calendar']],
            ['Social media', 2, ['Picking a platform', 'Posting plan', 'Replying to people']],
            ['Search engine optimisation', 2, ['Search words', 'Page titles and headings', 'Site speed']],
            ['Email and paid adverts', 2, ['Building an email list', 'Writing an email', 'Setting an advert budget']],
            ['Measure and final project', 2, ['Clicks and conversions', 'Reading reports', 'A full marketing plan']]
        ],
        project: 'A one-month marketing plan for a real or imagined local business.'
    },
    'full-stack': {
        audience: 'People who want to build complete websites and web apps.',
        needs: 'Comfort using a computer. Some basic coding helps.',
        outcomes: ['Build pages with HTML and CSS', 'Add behaviour with JavaScript', 'Create a React front end', 'Build an API and save data in a database'],
        modules: [
            ['HTML and CSS', 3, ['Page structure', 'Forms', 'Flexbox, Grid and phone layouts']],
            ['JavaScript', 4, ['Variables, loops and functions', 'Changing the page', 'Loading data']],
            ['Git and GitHub', 1, ['Saving versions', 'Branches', 'Sharing your code']],
            ['React', 4, ['Components', 'State', 'Forms and pages']],
            ['Node.js and APIs', 3, ['Servers', 'Routes', 'Checking input']],
            ['MongoDB', 2, ['Documents', 'Queries', 'Connecting your app']],
            ['Logins, deployment and project', 3, ['Sign up and log in', 'Putting a site online', 'Final web app']]
        ],
        project: 'A web app with login and a database, published online.'
    },
    'data-science': {
        audience: 'Learners who know some programming and want to work with data.',
        needs: 'Basic Python and school-level mathematics.',
        outcomes: ['Clean and explore data', 'Draw clear charts', 'Use basic statistics', 'Train and test machine learning models'],
        modules: [
            ['Python for data', 2, ['Lists and dictionaries', 'NumPy', 'Notebooks']],
            ['pandas', 3, ['Loading files', 'Cleaning', 'Grouping and joining']],
            ['Visualisation', 2, ['Choosing a chart', 'Matplotlib', 'Telling a story']],
            ['Statistics', 3, ['Averages and spread', 'Probability', 'Testing an idea']],
            ['Machine learning', 3, ['Regression', 'Classification', 'Checking accuracy']],
            ['Introduction to deep learning', 1, ['Neural networks', 'TensorFlow basics']],
            ['Final project', 2, ['Ask a question', 'Analyse the data', 'Present your findings']]
        ],
        project: 'An analysis of a public dataset with charts, a model and a short report.'
    },
    'python': {
        audience: 'Complete beginners.',
        needs: 'No coding experience.',
        outcomes: ['Write clear Python programs', 'Use functions and collections', 'Read and write files', 'Build small useful tools'],
        modules: [
            ['First steps', 2, ['Installing Python', 'Printing and input', 'Variables']],
            ['Decisions and loops', 3, ['if and else', 'for and while', 'Practice problems']],
            ['Collections', 3, ['Lists', 'Dictionaries', 'Sets and tuples']],
            ['Functions and modules', 3, ['Inputs and results', 'Splitting code into files', 'Using libraries']],
            ['Files and errors', 3, ['Text and CSV files', 'Handling errors', 'Debugging']],
            ['Object-oriented programming', 3, ['Classes', 'Objects', 'Inheritance']],
            ['Projects', 3, ['A to-do app', 'A marks calculator', 'Your own tool']]
        ],
        project: 'A small program of your choice that saves its data to a file.'
    },
    'php': {
        audience: 'Learners who want to build server-side websites.',
        needs: 'Basic HTML. A little programming helps.',
        outcomes: ['Write PHP pages', 'Handle forms safely', 'Store data in MySQL', 'Build a site with user accounts'],
        modules: [
            ['PHP basics', 3, ['Setup', 'Variables and types', 'Conditions and loops']],
            ['Functions and arrays', 3, ['Arrays', 'Functions', 'Including files']],
            ['Forms', 3, ['GET and POST', 'Validation', 'File uploads']],
            ['MySQL', 4, ['Tables', 'Queries', 'Prepared statements']],
            ['Sessions and security', 3, ['Log in and log out', 'Password hashing', 'Common attacks']],
            ['Object-oriented PHP', 2, ['Classes', 'Organising a project']],
            ['Final project', 2, ['Plan', 'Build', 'Publish']]
        ],
        project: 'A blog or notice board with user login and a database.'
    },
    'creative-writing': {
        audience: 'Anyone who wants to write stories, poems or essays.',
        needs: 'An interest in reading and writing.',
        outcomes: ['Write vivid descriptions', 'Create believable characters', 'Shape a complete story', 'Edit your own work'],
        modules: [
            ['Finding ideas', 1, ['Observation', 'Writing habits']],
            ['Description', 2, ['Show, do not tell', 'The five senses']],
            ['Characters and dialogue', 2, ['Wants and fears', 'Natural speech']],
            ['Story structure', 2, ['Beginning, middle and end', 'Conflict']],
            ['Poetry and essays', 1, ['Rhythm and imagery', 'Personal essays']],
            ['Revising and final piece', 2, ['Editing', 'Feedback', 'Finished work']]
        ],
        project: 'A finished short story, essay or set of poems.'
    }
};
