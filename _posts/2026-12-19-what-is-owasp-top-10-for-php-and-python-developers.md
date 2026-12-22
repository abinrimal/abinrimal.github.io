---
layout: post
title: "What Is OWASP? OWASP Top 10 for PHP and Python Developers"
date: 2026-12-19
categories: [cybersecurity]
tags: [owasp, owasp-top-10, appsec, python, django, php, laravel, wordpress, backend]
description: "A practical walk through the OWASP Top 10:2025 with Python, Django, PHP, Laravel and WordPress examples — access control, injection, secure design, and keeping dependencies patched."
featured: true
toc: true
cover_image: "/assets/images/blog/owasp-top-10/cover.svg"
cover_alt: "Cover diagram for the OWASP Top 10 article showing access control, injection, secure design, and patching"
excerpt: "Writing code that works and writing code that is secure are two different things. A practical walk through the OWASP Top 10:2025 with Python, Django, PHP, Laravel and WordPress examples."
---

As a developer, most of our work revolves around building web applications, working with databases, developing APIs and integrating different services.

During my Master's degree, where I specialised in Cybersecurity, I spent a lot of my time understanding how security affects the way we design and develop applications.

One thing that became clearer is that writing code that works and writing code that is secure are two different things.

An API might return the expected response, a database query might retrieve the correct records, and an application might work perfectly during testing. However, that does not necessarily mean the application is secure.

Recently, I came across an interesting discussion:

*Cybercriminals are not going to stop looking for vulnerabilities over Christmas or public holidays. How are we patching and monitoring applications when the regular development team is away?*

We would prioritise critical application components, including authentication, database access, payment processing and externally exposed APIs. Keeping Composer dependencies, Python packages and application frameworks updated is important, but patches should also be tested before reaching production.

Agentic AI could potentially help us to test our own applications by assigning different agents to review API endpoints, authentication mechanisms, dependencies and application configurations, as the idea is simple: identify weaknesses in your own application before someone else does.

However, AI-generated findings would still require human verification. Also, automated testing should operate within an authorised scope and controlled environment.

AI is increasingly becoming part of how devs approach security testing, but it should complement rather than replace established security practices, and this is where OWASP becomes relevant. How do OWASP's security risks relate to the kind of backend development we work with every day?

## 1. What is OWASP?

OWASP (Open Worldwide Application Security Project) is a community focused on publishing open-source tools and security resources and guidance on how we can build more secure software. One of its best-known projects is the OWASP Top 10, which is a widely used list for web developers to understand common security risks, avoid common coding flaws and test applications.

From my experience of working with Python and PHP, application security is a part of everyday backend development. Everyday work such as database queries, API endpoints, authentication, third-party integrations and application configuration can introduce several types of security weaknesses if they are not handled properly.

## The OWASP Top 10 Guide

The OWASP Top 10 is an awareness document highlighting ten important categories of web application security risks. I see this guide as a starting point for identifying weaknesses in application design and implementation, rather than a checklist that guarantees an application is secure.

The latest [OWASP Top 10:2025](https://top10.owasp.org/2025/) edition ([previous 2021 edition](https://top10.owasp.org/2021/)) lists:

### A01 Broken Access Control

This happens when an authenticated user can access resources or perform actions beyond their permissions.

For example, when building an API that retrieves user-specific records, we should ensure the backend checks ownership rather than simply accepting a record ID.

```python
order = get_object_or_404(
    Order,
    id=order_id,
    user=request.user
)
```

This simple query ensures that the requested record belongs to the authenticated user.

### A02 Security Misconfiguration

Sometimes security problems also come from development settings accidentally making their way into production.

For example, exposing debugging information or leaving sensitive configuration accessible can reveal unnecessary application details in any application.

```python
DEBUG = False
ALLOWED_HOSTS = ["example.com"]
```

We should always ensure APP_DEBUG=false in production and keep credentials outside the source code.

### A03 Software Supply Chain Failures

Modern applications depend on many third-party packages, libraries, plugins, and frameworks. With Python or PHP, this would include packages installed through pip and Composer, as well as WordPress plugins and themes.

We should regularly review dependencies and check for known vulnerabilities.

```bash
composer audit
pip-audit
```

Critical dependency updates still need to be monitored, prioritised and tested when teams are away.

### A04 Cryptographic Failures

Applications frequently handle passwords, API credentials and other sensitive information. Storing passwords in plain text or using weak hashing mechanisms could also expose user data.

Rather than implementing password hashing ourselves, we should use the framework's established functionality.

```python
user.set_password(password)
user.save()
```

Here, Django handles password hashing through its built-in password management system rather than storing the original password.

### A05 Injection

Injection occurs when untrusted inputs are treated as part of a database query or another executable command.

For example, directly combining an email address with an SQL statement can introduce SQL injection vulnerabilities.

**Unsafe:**

```php
$sql = "SELECT * FROM users WHERE email = '$email'";
```

**Safer approach:**

```php
$stmt = $pdo->prepare(
    "SELECT id FROM users WHERE email = ?"
);
$stmt->execute([$email]);
```

Using prepared statements or ORM queries in Django and Laravel always helps to keep user input separate from query instructions.

### A06 Insecure Design

Sometimes security weaknesses originate from how an application is designed rather than a particular line of code.

For example, when developing APIs that retrieve and map external data, we should consider request limits and response sizes rather than allowing unrestricted data retrieval.

```python
class SafePagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100

pagination_class = SafePagination
```

This limits how much data an API request can retrieve at once, reducing the risk of excessive resource consumption.

### A07 Authentication Failures

Authentication verifies the identity of a user accessing an application. Weak authentication mechanisms or endpoints that do not properly enforce authentication can expose protected functionality.

For example, when developing REST APIs with Django REST Framework where we require authenticated access:

```python
from rest_framework.permissions import IsAuthenticated

class OrderView(APIView):
    permission_classes = [IsAuthenticated]
```

This ensures the endpoint requires an authenticated user, while resource-level permissions must still be checked separately.

### A08 Software or Data Integrity Failures

Applications often retrieve data from external APIs and third-party services. One important consideration from my WordPress plugin development experience is not to assume that every external API response contains valid or expected data.

Before mapping or using the returned information, we should validate the response structure is a basic safeguard. Sensitive integrations should also verify the source and integrity of the data where required.

**PHP (WordPress API integration):**

```php
$data = json_decode(
    wp_remote_retrieve_body($response),
    true
);

if (
    !is_array($data) ||
    !isset($data['items']) ||
    !is_array($data['items'])
) {
    return new WP_Error(
        'invalid_response',
        'Unexpected API response.'
    );
}
```

This also prevents the plugin from blindly processing data that does not match the expected structure.

### A09 Security Logging and Alerting Failures

Logging is important when maintaining backend applications and investigating unexpected behaviour. However, simply recording errors is not enough if nobody reviews them or receives alerts about suspicious activity.

For example, when integrating external services, it is always better to log relevant failures without exposing API keys or sensitive information.

```python
logger.warning(
    "External API returned status %s",
    response.status_code
)
```

Repeated failures or unusual access patterns should also trigger appropriate alerts.

### A10 Mishandling of Exceptional Conditions

Applications do not always receive successful API responses. External services can become unavailable, requests can time out, and returned data can be incomplete or invalid.

For example, in a WordPress plugin fetching external API data, we should explicitly handle request failures rather than assuming every request succeeds.

**PHP (WordPress):**

```php
if (is_wp_error($response)) {
    return new WP_Error(
        'api_unavailable',
        'Data is temporarily unavailable.'
    );
}

$status = wp_remote_retrieve_response_code($response);

if ($status < 200 || $status >= 300) {
    return new WP_Error(
        'api_error',
        'The external service returned an error.'
    );
}
```

This would allow the application to handle an unavailable service without exposing internal error details or continuing as though the request succeeded.

## Final Thoughts

To sum up, application security connects directly with everyday development decisions, from writing database queries and managing dependencies to handling API integrations and production errors.

Whether we are developing a Django API, working with Laravel, integrating an external service or building a WordPress plugin, the same principles apply. OWASP is a useful reference for any developer out there, especially with the rise of AI.

Writing code that works is important. Writing code that handles data, permissions and application behaviour securely is just as important.

### References and Further Reading

- [OWASP Official Website](https://owasp.org/)
- [OWASP Top 10:2025](https://top10.owasp.org/)
- [OWASP Developer Guide](https://devguide.owasp.org/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
