// All site content lives here. Keep plan and course ids in step with supabase/schema.sql.
window.CTECH_DATA = {
    plans: [
        { id: 'basic', name: 'Basic', price: 199, features: ['Self-paced video lessons', 'Community forum', 'Completion certificate', '6 months access', 'Email support'] },
        { id: 'premium', name: 'Premium', price: 399, featured: true, features: ['Everything in Basic', 'Live weekly sessions', 'Monthly 1-on-1 mentoring', 'Project reviews', 'Lifetime access'] },
        { id: 'professional', name: 'Professional', price: 599, features: ['Everything in Premium', 'Weekly 1-on-1 calls', 'Resume and portfolio review', 'Mock interviews', 'Priority support'] }
    ],
    courses: [
        { id: 'digital-marketing', title: 'Digital Marketing Mastery', level: 'beginner', weeks: 12, text: 'Social media, SEO, content strategy and analytics for people starting out in marketing.' },
        { id: 'full-stack', title: 'Full Stack Web Development', level: 'intermediate', weeks: 20, text: 'HTML, CSS, JavaScript, React, Node.js and MongoDB, with projects for your portfolio.' },
        { id: 'data-science', title: 'Data Science with Python and AI', level: 'advanced', weeks: 16, text: 'Data handling, visualisation and machine learning with pandas, scikit-learn and TensorFlow.' },
        { id: 'python', title: 'Python Programming', level: 'beginner', weeks: 20, text: 'Python from the basics: data types, functions, files, modules and small practical projects.' },
        { id: 'php', title: 'PHP Development', level: 'intermediate', weeks: 20, text: 'Server-side PHP: forms, sessions, MySQL and building a complete web application.' },
        { id: 'creative-writing', title: 'Creative Writing Workshop', level: 'beginner', weeks: 10, text: 'Structured exercises and peer feedback to develop your writing.' }
    ],
    resources: [
        { area: 'islamic', title: 'ZANJAAN Study Guide', text: 'Study notes for the ZANJAAN course.', topics: ['Fundamental principles', 'Chapter-wise explanations', 'Practice exercises'] },
        { area: 'islamic', title: 'Madkhal and Manthiq', text: 'Logic and methodology in Islamic studies.', topics: ['Introduction to logic', 'Principles of reasoning', 'Classical texts and commentaries'] },
        { area: 'islamic', title: 'Fathul Mueen Handbook', text: 'A guide to Islamic jurisprudence.', topics: ['Principles of Islamic law', 'Categories of rulings', 'Scholarly opinions'] },
        { area: 'islamic', title: 'Qatr-u-Nida Grammar', text: 'Essentials of Arabic grammar.', topics: ['Morphology and syntax', 'Verb patterns', 'Sentence structures'] },
        { area: 'islamic', title: 'Urdu Language and Literature', text: 'Urdu grammar, literature and writing.', topics: ['Grammar and composition', 'Classical poetry', 'Modern prose'] },
        { area: 'islamic', title: 'Modern Arabic', text: 'Arabic for present-day communication and media.', topics: ['Conversation', 'Media Arabic', 'Business communication'] },
        { area: 'islamic', title: 'Mukhtasarul Bayan: Thajweed', text: 'Rules of Quranic recitation.', topics: ['Pronunciation', 'Practice exercises', 'Common mistakes'] },
        { area: 'islamic', title: 'Islamic History Timeline', text: 'Key periods of Islamic civilisation.', topics: ['Early Islam', 'The caliphates', 'The golden age'] },
        { area: 'islamic', title: 'Hadith Sciences', text: 'Hadith methodology and authentication.', topics: ['Chains of narration', 'Authentication', 'Classification'] },
        { area: 'general', title: 'IIT Statistics Cheatsheet', text: 'Core statistical ideas and formulas.', topics: ['Descriptive statistics', 'Probability distributions', 'Hypothesis testing'] },
        { area: 'general', title: 'English for IIT', text: 'Academic and professional English.', topics: ['Academic writing', 'Critical analysis', 'Presentations'] },
        { area: 'general', title: 'Computational Thinking', text: 'Problem solving and algorithmic thinking.', topics: ['Decomposition', 'Pattern recognition', 'Abstraction'] },
        { area: 'general', title: 'Programming Fundamentals', text: 'Programming concepts for beginners.', topics: ['Data structures', 'Control flow', 'Debugging'] },
        { area: 'general', title: 'Advanced Mathematics', text: 'Worked solutions for harder topics.', topics: ['Calculus', 'Linear algebra', 'Numerical methods'] },
        { area: 'general', title: 'Research Methodology', text: 'Planning and writing academic research.', topics: ['Research design', 'Data collection', 'Citation'] },
        { area: 'general', title: 'Leadership Development', text: 'Leadership and management basics.', topics: ['Team management', 'Decision making', 'Conflict resolution'] },
        { area: 'general', title: 'Effective Study Techniques', text: 'Study methods and time management.', topics: ['Active reading', 'Note taking', 'Exam preparation'] }
    ]
};
