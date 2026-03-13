# Content Management System Guide

Your website now uses an external content management system. All text content is stored in `.txt` files in the `content/` folder instead of being hardcoded in the HTML.

## How to Edit Content

1. **Find the correct content file**: Each page has a corresponding `.txt` file:
   - `content/index.txt` → Homepage
   - `content/about.txt` → About page
   - `content/publications.txt` → Publications page
   - `content/news.txt` → News page
   - `content/research.txt` → Research page
   - `content/members.txt` → Lab Members page
   - `content/contact.txt` → Contact page

2. **Edit the content**: Open any `.txt` file and modify the text values after the colons.
   
   Example format:
   ```
   SITE_NAME: example lab
   FOOTER: Universitas Excellentia | Departmentum Scientiae
   SECTION_TITLE: My New Title
   SECTION_TEXT: My new paragraph text here.
   ```

3. **Save and refresh**: Simply save the `.txt` file and refresh your browser. The changes will load automatically.

## Content Structure

Content files use a simple `KEY: VALUE` format:
- **SITE_NAME** - The name of your lab that appears in the header
- **FOOTER** - Footer text displayed at the bottom of the page
- **PAGE_TITLE** - Main heading on each page
- **SECTION_TEXT_1, SECTION_TEXT_2, etc.** - Paragraph content
- **STAT_PUBLICATIONS, STAT_TEAM, STAT_PROJECTS** - Statistics on the About page

## Adding New Content Sections

If you want to add more editable content sections:

1. **Add the key-value pair** to the appropriate `.txt` file:
   ```
   SECTION_TEXT_4: Your new content here
   ```

2. **Add the data-content-key attribute** to the HTML element:
   ```html
   <p data-content-key="SECTION_TEXT_4">Your new content here</p>
   ```

The JavaScript will automatically load and inject the content from the `.txt` file.

## Tips

- Keep `KEY` names in UPPERCASE for consistency
- Use `: ` (colon + space) to separate keys and values
- One content item per line
- Don't use colons in your content values; use semicolons or dashes instead
- Changes load automatically when you save and refresh the page

## How It Works

The system uses JavaScript to:
1. Detect which page is currently being viewed
2. Load the corresponding `.txt` content file
3. Parse the key-value pairs
4. Inject content into HTML elements that have `data-content-key` attributes

This makes your website much easier to maintain, as editors don't need to touch HTML at all!
