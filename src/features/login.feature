Feature: OrangeHRM User Login Feature

  As an OrangeHRM system administrator or employee
  I want to authenticate with my credentials
  So that I can access the HR management dashboard

  Background:
    Given the user navigates to the OrangeHRM login page

  @smoke @positive @env
  Scenario: Successful login using standard environment credentials
    When the user logs in with standard credentials
    Then the user should see the dashboard page

  @positive
  Scenario: Successful login with valid credentials
    When the user enters username "Admin" and password "admin123"
    And clicks the login button
    Then the user should see the dashboard page

  @negative
  Scenario Outline: Failed login with invalid credentials
    When the user enters username "<username>" and password "<password>"
    And clicks the login button
    Then an error message "<error_message>" should be displayed

    Examples:
      | username | password | error_message       |
      | Invalid  | admin123 | Invalid credentials |
      | Admin    | wrong123 | Invalid credentials |
      | Incorrect| BadPass  | Invalid credentials |

  @negative @validation
  Scenario: Validation errors when submitting empty fields
    When the user enters username "" and password ""
    And clicks the login button
    Then validation messages for required fields should be displayed
