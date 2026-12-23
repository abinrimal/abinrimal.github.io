---
layout: page
title: About
description: "About Abin Rimal, a software engineer in Sydney, Australia, specialising in backend and cloud engineering, with 7+ years of experience building and operating production systems."
permalink: /about/
wide: true
---

<div class="about-intro">
  <div class="about-intro__text" markdown="1">

## About me

I'm Abin Rimal, a software engineer based in Sydney, Australia. I specialise in backend and cloud engineering, with supporting experience in full-stack development, DevOps automation and application security.

Most of my work is production software: backend APIs, database-backed web applications, cloud infrastructure, and the deployment and security work around them. I've done that work for more than seven years, first in Nepal and now in Australia.

I completed a Master of Information Technology with a Cybersecurity specialisation at CIHE Australia in 2026.

  </div>
  <figure class="about-intro__photo">
    <picture>
      <source srcset="{{ '/assets/images/abin-about.webp' | relative_url }}" type="image/webp">
      <img src="{{ '/assets/images/abin-about.jpg' | relative_url }}" alt="Abin Rimal" width="960" height="1200" loading="lazy" decoding="async">
    </picture>
  </figure>
</div>

---

## Background

My career started at Prabidhi Labs in Kathmandu, where I spent seven years building and maintaining production web systems. The work was practical from day one — backend development, infrastructure management, and security operations across a large portfolio of live environments. Working at that volume teaches practical lessons: how systems fail in production, what a bad deployment costs, and how security issues compound when nobody owns them.

I moved to Australia to deepen that technical foundation at postgraduate level. Alongside my studies, I volunteered as a web developer for Australian Refugee Volunteers Inc., contributing to a production Next.js and PostgreSQL platform that delivers real services to real people. It was also my first substantial experience contributing to a production platform in Australia.

More recently, I've been building The Connect Education — a FastAPI microservices platform with PostgreSQL, Docker, and CI/CD pipelines on AWS. It involves the usual microservices trade-offs: service boundaries, data ownership, deployment pipelines, and keeping the whole thing operable.

---

## What I work on

My work falls into three areas.

The first is backend systems. I design API-first services using Python and FastAPI (and PHP/Laravel where that fits the project), with PostgreSQL or MySQL as the data layer. Schema design and query performance matter to me, as does writing services other engineers can maintain.

The second is cloud infrastructure and delivery. I containerise with Docker, work with AWS and Azure, use Terraform for infrastructure as code, and automate releases with GitHub Actions. I prefer infrastructure that can be versioned, reviewed, and rolled back over manual console changes.

The third is application security. That includes secure development practices in day-to-day work, and cybersecurity research: my graduate project was a hybrid honeypot system for detecting and classifying attacker behaviour.

---

## Technologies

Python is my primary language, used across backend services, data work, and security tooling. FastAPI is my usual framework for API development, and I also work in PHP with Laravel. On the frontend I use JavaScript, React, and Next.js.

For infrastructure I work with AWS, Azure, Docker, Terraform, and GitHub Actions, mostly on Linux. For data, PostgreSQL is where I spend most of my time, along with MySQL and Redis, and I integrate systems over REST and SOAP/WSDL where required.

I've also worked with WordPress and Shopify in production client work, including building and publishing the CourseStream plugin for WordPress.

Security is part of how I approach all of this work, not a separate step at the end.

---

## Professional Experience

**Zeal Digital — Website Project Manager & Developer**
Parramatta, Australia · Full-time, on-site · August 2026 – Present

At Zeal Digital I deliver website and e-commerce projects from requirements through to deployment, coordinating clients, design, development and SEO teams. The role combines project delivery with hands-on development.

On the development side, I build custom WordPress functionality, including CourseStream, a published plugin that retrieves and maps external API data through shortcodes so the same integration works across themes and page builders. I also write custom PHP and JavaScript, troubleshoot Shopify theme issues, and handle QA and launches across client projects.

**Australian Refugee Volunteers Inc. — Volunteer Web Developer**
Sydney, Australia · June 2026 – Present

Contributing to a production platform built with Next.js, PostgreSQL, and a headless CMS, delivering services to refugees and volunteers across Australia. Collaborative development with real users depending on the output.

**Warrimoo Kitchens — ICT Security and Systems Support**
Sydney, Australia

Hands-on ICT security and systems work in an Australian business context: device management, access control, network security, and day-to-day systems support.

**Freelance — Web Developer**
June 2024 – July 2026

Independent web development work.

**Prabidhi Labs — Software Developer**
Kathmandu, Nepal · January 2020 – May 2024

Backend development, integrations, infrastructure management, and security operations for a large and varied portfolio of production web systems. The work covered building and maintaining systems end to end, then operating them in production: deployments, live incidents, security issues, and reliability work across many client environments.

**Prabidhi Labs — Junior Developer**
Kathmandu, Nepal · March 2017 – December 2019

Started at Prabidhi Labs building and maintaining production web systems — backend development and site functionality under senior engineers, and early exposure to how live systems behave under real client load. Across both Prabidhi Labs roles I spent more than seven years in production engineering.

---

## Research and Cybersecurity

My graduate research project was a Hybrid Honeypot System — a multi-sensor threat detection platform built to capture, classify, and analyse attacker behaviour.

The system integrates Cowrie for SSH honeypot simulation, Glastopf for web-based trap deployment, and Snort IDS for network-level intrusion detection. Collected data flows into a machine learning pipeline that applies anomaly detection to classify attack types without relying on static signatures. A FastAPI dashboard surfaces the results in real time.

The engineering challenge wasn't any single component — it was making them work together reliably. Snort generates high volumes of noisy data. Cowrie and Glastopf produce logs in different formats. The ML pipeline has to process all of it quickly enough to be useful. Solving that required thinking carefully about data ingestion, normalisation, and latency at every step.

What I took from this project was less about the specific tools and more about the design discipline. Defensive systems have to be honest about what they can and can't detect. A system that generates too many false positives gets ignored. One that misses real threats is worse than nothing. Getting that balance right is an engineering problem, not just a research one.

---

## Community and writing

I volunteer as a web developer with Australian Refugee Volunteers Inc., contributing to a platform that provides practical support to refugees and volunteers across Australia.

I also write here about software engineering, backend development and security. Writing about a system is a good way to check that I actually understand it.

---

## Get in touch

I'm open to conversations about software engineering, backend development, cloud infrastructure and technical collaboration. Send me a message and I'll get back to you.

[LinkedIn profile](https://www.linkedin.com/in/abinrimal) · [Contact me](/contact/)
