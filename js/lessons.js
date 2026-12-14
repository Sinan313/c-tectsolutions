// Starter lessons and quizzes, keyed by course id. `answer` is the index of the correct option.
window.CTECH_LESSONS = {
    'digital-marketing': {
        lessons: [
            { id: 'audience', title: 'Know your audience', minutes: 8, body: ['Marketing works when it speaks to a specific person. Write down who you want to reach, what problem they have and where they spend time online.', 'A short persona keeps every post and advert focused.'], task: 'Describe one customer in five lines: age, goal, problem, favourite platform and budget.' },
            { id: 'seo', title: 'Search engine basics', minutes: 10, body: ['SEO helps people find your pages through search. Start with the words your audience actually types, then answer that question clearly on one page.', 'Use a descriptive title, clear headings and fast-loading pages.'], task: 'Pick three search phrases for a bakery and write a page title for each.' },
            { id: 'content', title: 'Content and social media', minutes: 10, body: ['Useful content earns attention: how-to posts, short videos and honest stories. Plan a simple calendar so you publish steadily.', 'Choose one or two platforms your audience uses instead of trying to be everywhere.'], task: 'Plan one week of posts for one platform.' },
            { id: 'analytics', title: 'Measuring results', minutes: 9, body: ['Decide what success means before you start. Click-through rate is clicks divided by views. Conversion rate is actions divided by visitors.', 'Change one thing at a time so you know what made the difference.'], task: 'A post had 2,000 views and 60 clicks. Work out its click-through rate.' }
        ],
        quiz: [
            { q: 'What should you define first?', options: ['The logo colour', 'The audience', 'The advert budget'], answer: 1 },
            { q: 'Click-through rate is…', options: ['Clicks divided by views', 'Views divided by clicks', 'Sales minus costs'], answer: 0 },
            { q: 'Good SEO starts with…', options: ['Repeating one word many times', 'The words people search for', 'Buying followers'], answer: 1 }
        ]
    },
    'full-stack': {
        lessons: [
            { id: 'html', title: 'HTML structure', minutes: 10, body: ['HTML describes what is on a page. Elements such as header, main, nav and button give content meaning, which helps browsers and screen readers.'], code: '<main>\n  <h1>My page</h1>\n  <button>Save</button>\n</main>', task: 'Write the HTML for a page with a heading, a paragraph and a link.' },
            { id: 'css', title: 'CSS layout', minutes: 12, body: ['CSS controls appearance. Flexbox arranges items in one direction; Grid arranges rows and columns together.'], code: '.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 1rem;\n}', task: 'Build a row of three cards that stacks on a phone.' },
            { id: 'js', title: 'JavaScript and the DOM', minutes: 14, body: ['JavaScript makes pages respond. The DOM is the browser’s tree of elements, which your code can read and change.'], code: "const button = document.querySelector('button');\nbutton.addEventListener('click', () => {\n  button.textContent = 'Saved';\n});", task: 'Make a counter that goes up on every click.' },
            { id: 'server', title: 'Servers and APIs', minutes: 14, body: ['A server receives requests and sends responses. An API usually returns JSON that the page displays. Always check input on the server, because the browser can be changed by the user.'], code: "import express from 'express';\nconst app = express();\napp.get('/hello', (req, res) => res.json({ message: 'Hello' }));\napp.listen(3000);", task: 'Add a route that returns a list of three courses.' }
        ],
        quiz: [
            { q: 'Which language describes page structure?', options: ['CSS', 'HTML', 'SQL'], answer: 1 },
            { q: 'Which is best for rows and columns together?', options: ['CSS Grid', 'float', 'margin'], answer: 0 },
            { q: 'Where must input be validated?', options: ['Only in the browser', 'On the server', 'In the CSS'], answer: 1 }
        ]
    },
    'data-science': {
        lessons: [
            { id: 'questions', title: 'Start with a question', minutes: 8, body: ['Good analysis begins with a clear question and the decision it will inform. Then find which data can answer it and check where that data came from.'], task: 'Turn “look at our sales” into one specific question.' },
            { id: 'pandas', title: 'Loading data with pandas', minutes: 12, body: ['A pandas DataFrame is a table in Python. Look at its size, column types and missing values before analysing it.'], code: "import pandas as pd\ndf = pd.read_csv('sales.csv')\nprint(df.head())\nprint(df.isna().sum())", task: 'Load any CSV file and count its missing values.' },
            { id: 'visual', title: 'Visualising data', minutes: 10, body: ['Use a line chart for change over time, bars to compare categories and a scatter plot to see the relationship between two numbers. Label your axes.'], task: 'Choose a chart for monthly revenue and explain why.' },
            { id: 'models', title: 'Your first model', minutes: 14, body: ['A model learns patterns from training data. Test it on data it has not seen, otherwise you cannot tell whether it has only memorised the examples.'], code: 'from sklearn.model_selection import train_test_split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=1)', task: 'Explain overfitting in your own words.' }
        ],
        quiz: [
            { q: 'Which chart suits change over time?', options: ['Pie chart', 'Line chart', 'Word cloud'], answer: 1 },
            { q: 'Why keep a test set?', options: ['To check the model on unseen data', 'To make training slower', 'To remove columns'], answer: 0 },
            { q: 'What is a DataFrame?', options: ['A chart', 'A table of data', 'A model'], answer: 1 }
        ]
    },
    'python': {
        lessons: [
            { id: 'values', title: 'Values and variables', minutes: 8, body: ['A variable is a name for a value. Common types are int, float, str and bool.'], code: "name = 'Aisha'\nage = 20\nprint(f'{name} is {age}')", task: 'Store your name and city, then print them in one sentence.' },
            { id: 'flow', title: 'Conditions and loops', minutes: 10, body: ['Use if to choose and for to repeat. Indentation shows which lines belong together.'], code: "for n in range(1, 6):\n    if n % 2 == 0:\n        print(n, 'is even')", task: 'Print the numbers from 1 to 20 that divide by 3.' },
            { id: 'functions', title: 'Functions', minutes: 10, body: ['A function packages steps so you can reuse them. It takes inputs and can return a result.'], code: 'def area(width, height):\n    return width * height\n\nprint(area(3, 4))', task: 'Write a function that returns the average of a list.' },
            { id: 'files', title: 'Lists and files', minutes: 12, body: ['Lists hold items in order. Open files with a with block so they are closed automatically.'], code: "with open('notes.txt') as file:\n    lines = [line.strip() for line in file]\nprint(len(lines))", task: 'Count the words in a text file.' }
        ],
        quiz: [
            { q: 'What does range(1, 4) produce?', options: ['1, 2, 3', '1, 2, 3, 4', '0, 1, 2, 3'], answer: 0 },
            { q: 'Which keyword defines a function?', options: ['func', 'def', 'function'], answer: 1 },
            { q: 'What is the type of 3.5?', options: ['int', 'str', 'float'], answer: 2 }
        ]
    },
    'php': {
        lessons: [
            { id: 'start', title: 'How PHP works', minutes: 8, body: ['PHP runs on the server and sends the result, often HTML, to the browser. Variables start with a dollar sign.'], code: "<?php\n$name = 'Aisha';\necho 'Hello ' . htmlspecialchars($name);", task: 'Show today’s date on a page.' },
            { id: 'forms', title: 'Handling forms', minutes: 12, body: ['Form data arrives in $_POST or $_GET. Never trust it: validate it, and escape it before showing it.'], code: "<?php\n$email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);\nif (!$email) {\n    echo 'Enter a valid email';\n}", task: 'Build a contact form that rejects an empty message.' },
            { id: 'database', title: 'Databases with PDO', minutes: 14, body: ['Use prepared statements so user input cannot change your SQL.'], code: "<?php\n$stmt = $pdo->prepare('SELECT * FROM users WHERE email = ?');\n$stmt->execute([$email]);\n$user = $stmt->fetch();", task: 'Write a query that saves a message safely.' },
            { id: 'sessions', title: 'Sessions and passwords', minutes: 12, body: ['Sessions remember a signed-in user between requests. Store passwords only as hashes using password_hash, and check them with password_verify.'], code: '<?php\nsession_start();\n$hash = password_hash($password, PASSWORD_DEFAULT);', task: 'Explain why passwords are never stored as plain text.' }
        ],
        quiz: [
            { q: 'Where does PHP run?', options: ['In the browser', 'On the server', 'In the CSS'], answer: 1 },
            { q: 'What prevents SQL injection?', options: ['Prepared statements', 'Longer table names', 'Hiding the form'], answer: 0 },
            { q: 'How should passwords be stored?', options: ['As plain text', 'In a cookie', 'As hashes'], answer: 2 }
        ]
    },
    'creative-writing': {
        lessons: [
            { id: 'show', title: 'Show, do not tell', minutes: 8, body: ['Instead of naming a feeling, show what the person does and notices. “He was nervous” becomes “He folded the receipt until it tore.”'], task: 'Rewrite “She was happy” without using the word happy.' },
            { id: 'character', title: 'Building characters', minutes: 10, body: ['A memorable character wants something and faces an obstacle. Their choices under pressure reveal who they are.'], task: 'Write a character’s want, fear and one habit.' },
            { id: 'structure', title: 'Story structure', minutes: 10, body: ['A simple shape is beginning, middle and end: something changes, the difficulty grows, and a choice resolves it.'], task: 'Outline a story in three sentences.' },
            { id: 'revise', title: 'Revising your work', minutes: 9, body: ['Drafting and editing are different jobs. Rest the draft, read it aloud and cut what does not serve the story.'], task: 'Cut a paragraph you wrote by a quarter.' }
        ],
        quiz: [
            { q: 'Which line shows rather than tells?', options: ['He was angry.', 'He slammed the drawer.', 'He felt bad.'], answer: 1 },
            { q: 'A strong character usually…', options: ['Wants something', 'Never changes their mind', 'Has no problems'], answer: 0 },
            { q: 'When revising, it helps to…', options: ['Add more adjectives', 'Skip re-reading', 'Read it aloud'], answer: 2 }
        ]
    }
};
