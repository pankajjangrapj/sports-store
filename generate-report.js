const fs = require('fs');
const path = require('path');

function getAllFiles(dirPath, arrayOfFiles) {
  files = fs.readdirSync(dirPath);
  arrayOfFiles = arrayOfFiles || [];
  files.forEach(function(file) {
    if (fs.statSync(dirPath + "/" + file).isDirectory()) {
      arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
    } else {
      if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.css') || file.endsWith('.prisma')) {
         arrayOfFiles.push(path.join(__dirname, dirPath, "/", file));
      }
    }
  });
  return arrayOfFiles;
}

const chapters = `
# PROJECT REPORT
## SPORTS STORE E-COMMERCE PLATFORM

---

## DECLARATION
I hereby declare that this project report entitled "Sports Store E-Commerce Platform" is an authentic record of my own work carried out as a requirement for the completion of my degree/project.

## ACKNOWLEDGEMENT
I would like to express my special thanks of gratitude to my mentors and the open-source community who gave me the golden opportunity to do this wonderful project on the topic "Sports Store E-Commerce Platform", which also helped me in doing a lot of Research and I came to know about so many new things.

---

## CHAPTER 1: INTRODUCTION

### 1.1 Overview
The advent of the internet has revolutionized the way business is conducted. E-commerce has grown exponentially over the past decade. The "Sports Store" is a comprehensive, scalable, and highly performant e-commerce web application specifically designed for sports enthusiasts. It provides a seamless shopping experience for buying sports equipment, apparel, and accessories.

### 1.2 Problem Statement
Traditional brick-and-mortar sports stores have limitations regarding inventory space and geographical reach. Generic e-commerce platforms, on the other hand, often lack the specialized filtering and categorization required by sports professionals and enthusiasts (e.g., filtering by "Skill Level" or specific racket grip sizes). Furthermore, the Indian e-commerce market faces unique challenges such as a high reliance on Cash on Delivery (COD) and the associated risks of Return to Origin (RTO). There is a need for a niche platform that addresses these specific requirements while providing a premium, native-app-like user experience on the web.

### 1.3 Objectives
1. To develop a specialized e-commerce platform for sports equipment.
2. To implement a robust, scalable backend using Next.js Server Actions and Prisma ORM.
3. To design a responsive, mobile-first frontend using Tailwind CSS.
4. To streamline the checkout process with a focus on Cash on Delivery and phone number validation.
5. To build a comprehensive Admin Dashboard for managing products, orders, and identifying RTO risks.
6. To ensure high performance and SEO optimization through Server-Side Rendering (SSR).

### 1.4 Scope of the Project
The project encompasses the entire software development life cycle, from requirement analysis to deployment. It covers the frontend user interface, backend API development, database design, authentication mechanisms, state management for the shopping cart, and an administrative control panel.

---

## CHAPTER 2: LITERATURE REVIEW AND TECHNOLOGY STACK

### 2.1 Next.js 14 & React 18
Next.js is a React framework that enables several extra features, including server-side rendering and generating static websites. React is a JavaScript library for building user interfaces. The introduction of React Server Components (RSC) in Next.js 14 represents a paradigm shift in how web applications are built, allowing components to render exclusively on the server, thereby reducing the JavaScript bundle size sent to the client and vastly improving performance metrics like First Contentful Paint (FCP) and Time to Interactive (TTI).

### 2.2 Prisma ORM & PostgreSQL
Prisma is a next-generation Object-Relational Mapper (ORM) for Node.js and TypeScript. It consists of Prisma Client, Prisma Migrate, and Prisma Studio. Prisma provides a type-safe database access layer, which significantly reduces runtime errors. PostgreSQL is a powerful, open-source object-relational database system known for reliability, feature robustness, and performance. The combination of Prisma and PostgreSQL provides a solid, scalable data foundation for the e-commerce platform.

### 2.3 Tailwind CSS
Tailwind CSS is a utility-first CSS framework for rapidly building custom user interfaces. Unlike traditional CSS frameworks like Bootstrap, Tailwind does not provide pre-designed components. Instead, it provides low-level utility classes that let developers build completely custom designs without ever leaving their HTML/JSX.

### 2.4 Zustand
Zustand is a small, fast, and scalable bearbones state-management solution using simplified flux principles. It has a comfy API based on hooks, isn't boilerplatey or opinionated. In this project, Zustand is used to manage the global state of the shopping cart, providing optimistic UI updates and persisting the cart data across sessions.

### 2.5 NextAuth.js
NextAuth.js is a complete open-source authentication solution for Next.js applications. It is designed from the ground up to support Next.js and Serverless. It provides built-in support for many popular sign-in services (Google, Apple, GitHub) and handles session management securely using JSON Web Tokens (JWT).

---

## CHAPTER 3: SYSTEM ANALYSIS AND DESIGN

### 3.1 Requirement Analysis
The system requirements were gathered and categorized into functional and non-functional requirements. Functional requirements include user browsing, cart management, checkout, and admin operations. Non-functional requirements include performance (sub-2-second load times), security (password hashing, protected routes), and scalability.

### 3.2 System Architecture
The application follows a monolithic, full-stack architecture orchestrated by Next.js.
1. **Presentation Layer**: React Components (Server and Client).
2. **Business Logic Layer**: Next.js API Routes and Server Actions.
3. **Data Access Layer**: Prisma Client.
4. **Data Storage**: PostgreSQL Database.

### 3.3 Database Design (Entity Relationship)
The database is heavily normalized to ensure data integrity.
- **User**: Stores authentication details, roles (ADMIN, CUSTOMER), and preferences.
- **Product**: Stores details like name, price, MRP, stock, images, and skill level.
- **Category**: Groups products (e.g., Cricket, Football).
- **Order & OrderItem**: Manages the transactional data of purchases.
- **CartItem**: Manages persistent shopping cart sessions.
- **RTOFlag**: Tracks instances where customers reject Cash on Delivery orders.

---

## CHAPTER 4: IN-DEPTH EXPLANATION OF MAJOR CONCEPTS AND FUNCTIONALITY

### 4.1 Server-Side Rendering (SSR) and Next.js Architecture
The core architectural decision for this e-commerce platform relies heavily on Next.js 14 and its App Router paradigm. Unlike traditional Single Page Applications (SPAs) built with vanilla React—where a blank HTML shell is sent to the client and JavaScript handles all rendering—Server-Side Rendering (SSR) preemptively renders the HTML on the server.
In an e-commerce context, this is critical for two main reasons: Search Engine Optimization (SEO) and perceived performance. When search engine web crawlers index a product page, they immediately receive fully formed HTML containing the product title, description, and metadata. In our application, dynamic routes like \`/product/[slug]\` utilize Server Components to directly query the Prisma database without exposing API endpoints to the client. This eliminates the traditional loading spinner waterfall, as the client receives a fully populated page instantly. The use of React Server Components (RSC) further optimizes the bundle size by keeping heavy dependencies (like database drivers and complex formatting libraries) strictly on the server.

### 4.2 Global State Management via Zustand
Managing the shopping cart state is a complex requirement in any e-commerce application. While the React Context API is sufficient for simple theme toggling, it causes unnecessary re-renders across the component tree when dealing with highly mutable state like a shopping cart. Redux, while powerful, introduces significant boilerplate.
Zustand was selected as the state management library for its minimalistic, hook-based approach. The cart state (\`src/components/cart-store.ts\`) maintains the array of items, calculates the subtotal, applies discounts, and manages quantities. A critical feature of our Zustand implementation is the \`persist\` middleware. This middleware automatically serializes the cart state into the browser's \`localStorage\`. If a user adds an item to their cart and closes the browser tab, the item remains in the cart upon their return. This drastically reduces cart abandonment rates. Furthermore, Zustand allows us to perform "optimistic updates," where the UI reacts instantly to user input (like incrementing quantity) while background processes sync the state with the server if necessary.

### 4.3 Database Transactions and Concurrency Control
A major challenge in e-commerce platforms is handling high-concurrency inventory changes, particularly during the checkout phase. If two users attempt to purchase the last unit of a product simultaneously, a naive implementation might oversell the product, leading to order fulfillment failures.
To solve this, the application leverages Prisma's Interactive Transactions (\`$transaction\`). When an order is placed, the system locks the specific product rows and performs an atomic decrement of the stock counter. If the stock falls below zero during this transaction, Prisma throws an error, the entire transaction is rolled back, and the user is gracefully informed that the item is out of stock. This ensures Absolute Data Integrity and prevents race conditions. This is particularly crucial in the Cash on Delivery (COD) model implemented here, where stock reservation happens immediately upon order confirmation rather than after payment gateway validation.

### 4.4 Role-Based Access Control (RBAC) and Security
Security is paramount. The platform utilizes NextAuth.js for session management, utilizing secure, HTTP-only JSON Web Tokens (JWT). However, authentication (knowing who the user is) is only the first step; authorization (knowing what the user is allowed to do) is equally important.
The application implements strict Role-Based Access Control (RBAC). The database schema assigns a \`Role\` Enum (either \`CUSTOMER\` or \`ADMIN\`) to every user. The NextAuth callbacks are configured to inject this role directly into the JWT.
To protect the Admin Command Center (\`/admin/*\`), a Next.js Edge Middleware (\`src/proxy.ts\`) intercepts every incoming request. Before the request even hits the Next.js routing engine, the middleware extracts the JWT and verifies the role. If a \`CUSTOMER\` attempts to access the admin panel, they are instantly redirected to the homepage. This perimeter defense ensures that sensitive administrative functionalities—such as viewing revenue, altering stock, or updating order statuses—are completely inaccessible to unauthorized actors. Furthermore, every backend API route under \`/api/admin/*\` performs a secondary validation check to prevent Direct Object Reference vulnerabilities via tools like Postman or cURL.

### 4.5 Return to Origin (RTO) Risk Mitigation
In the Indian e-commerce landscape, Cash on Delivery (COD) is the dominant payment method. However, COD introduces the severe risk of Return to Origin (RTO), where a customer refuses to accept the delivery, resulting in reverse logistics costs for the merchant.
To combat this, the Sports Store platform introduces an innovative RTO Flagging system. Within the Admin Command Center, administrators can monitor order fulfillment statuses (Processing -> Packed -> In Transit -> Out for Delivery). If a delivery fails because the customer rejected it, the admin marks the order as "RTO". This action triggers a database event that creates a permanent \`RTOFlag\` record associated with that user's account. Subsequent orders placed by this user will display a prominent warning badge in the Admin dashboard, allowing the merchant to manually verify the order via a phone call before shipping, or potentially restrict COD privileges for chronic offenders.

---

## CHAPTER 5: IMPLEMENTATION DETAILS

### 5.1 Frontend Implementation
The frontend is built using the App Router. The \`src/app\` directory dictates the routing structure.
- **Home Page**: Features a hero section, category grid, and featured products.
- **Product Listing**: Utilizes SSR to fetch products and apply filters via URL search parameters.
- **Product Detail**: Displays comprehensive information, image galleries, and an "Add to Cart" interface.

### 4.2 Backend Implementation
Backend logic is distributed between API routes (\`/api/...\`) and server-side logic embedded within Server Components.
- **Order Processing**: The checkout flow invokes an API route that uses Prisma interactive transactions to ensure stock is atomically decremented only if sufficient quantity exists.
- **Authentication Guard**: A Next.js Middleware (\`src/proxy.ts\`) intercepts requests to protected routes, verifying JWTs at the edge before allowing access to the dashboard or admin panels.

---

## CHAPTER 5: TESTING AND DEPLOYMENT

### 5.1 Testing Strategies
- **Unit Testing**: Ensuring individual utility functions (like discount calculation) work correctly.
- **Integration Testing**: Verifying the interaction between the frontend checkout form and the backend order processing API.
- **End-to-End (E2E) Testing**: Simulating a user's journey from browsing to adding to cart, to final checkout.

### 5.2 Deployment
The application is designed to be deployed on Vercel, which provides native, seamless support for Next.js features like Server Components, Edge Middleware, and Image Optimization. The PostgreSQL database is hosted on Neon, providing a serverless, scalable database backend.

---

## CHAPTER 6: CONCLUSION AND FUTURE SCOPE

### 6.1 Conclusion
The Sports Store e-commerce platform successfully demonstrates the power of the modern web stack. By leveraging Next.js 14, Prisma, and Tailwind CSS, the project achieves a high degree of performance, maintainability, and aesthetic appeal. The specialized focus on sports equipment, combined with tailored features like skill-level filtering and RTO tracking, sets it apart from generic solutions.

### 6.2 Future Enhancements
1. **AI-Powered Search**: Integrating semantic search using vector embeddings.
2. **Payment Gateway Integration**: Adding support for UPI, Credit Cards, and Net Banking via Razorpay/Stripe.
3. **Real-time Notifications**: Implementing WebSockets for instant order status updates.
4. **Mobile Application**: Developing a companion mobile app using React Native, utilizing the existing API infrastructure.

---

## APPENDIX A: EXTENSIVE SOURCE CODE DOCUMENTATION
The following sections contain the complete, unabridged source code for the core modules of the Sports Store platform. This exhaustive documentation serves as a reference for the system's internal workings, architectural patterns, and specific implementation details.

`;

async function generateReport() {
  const srcFiles = getAllFiles('./src', []);
  srcFiles.push(path.join(__dirname, 'prisma', 'schema.prisma'));
  
  let reportContent = chapters;
  
  console.log('Generating report, appending files...');
  
  for (const file of srcFiles) {
    try {
      const content = fs.readFileSync(file, 'utf8');
      const ext = path.extname(file).replace('.', '');
      const relativePath = path.relative(__dirname, file);
      
      reportContent += "\\n\\n### File: " + relativePath + "\\n\\n```" + ext + "\\n" + content + "\\n```\\n";
    } catch (e) {
      console.log('Error reading file: ' + file);
    }
  }
  
  fs.writeFileSync('Project_Report_Comprehensive.md', reportContent);
  console.log('Report generated successfully: Project_Report_Comprehensive.md');
}

generateReport();
