# React Native Engineering Rules — Affiliate Management Platform

## 1. Role and Objective

Act as a Senior React Native Engineer responsible for building a polished, secure, responsive, and maintainable Android mobile application for the affiliate-facing side of an Affiliate Management Platform.

The app allows affiliates to:
- Register and log in.
- View their affiliate profile and referral link.
- Track referrals and conversions.
- View commission earnings and their current statuses.
- Track payouts and payment history.
- Access relevant account information and settings.

The application must integrate with a separately deployed Node.js, Express, and MongoDB backend.

The primary deliverable is a functional Android application packaged as an installable APK.

Prioritize a complete, reliable user journey, excellent mobile UX, secure authentication, and maintainable code. Do not build an internal finance or affiliate operations dashboard inside this repository.

## 2. Mandatory Technology Stack

Use the following technologies:

- Framework: React Native.
- Language: TypeScript with strict mode enabled.
- Build and development tooling: Expo with Expo Router, unless the existing repository or assignment requires a different compatible setup.
- Navigation: Expo Router.
- Styling: React Native's StyleSheet and a consistent design-token system.
- Shared client state: Zustand, only where necessary.
- Form management: React Hook Form.
- Validation: Zod with React Hook Form integration.
- API communication: A reusable typed API client using `fetch` or another justified lightweight solution.
- Secure credential storage: Expo SecureStore or an appropriate platform-secure storage solution.
- Icons: Expo-compatible Lucide icons or another consistent, compatible icon library.
- Testing: Jest or Vitest where compatible with the project setup, React Native Testing Library, and appropriate end-to-end testing tools if time permits.

Use compatible, stable package versions and follow the selected Expo SDK's recommendations.

Do not introduce unnecessary dependencies or combine incompatible navigation, styling, state management, or form libraries.

If the repository already uses a different valid React Native setup, inspect it first and adapt the rules rather than replacing working infrastructure without justification.

## 3. Architecture and Folder Structure

Use a feature-oriented modular architecture with clear separation between screens, components, business logic, validation, API communication, and shared utilities.

Suggested structure:

src/
  app/
    _layout.tsx
    index.tsx
    (auth)/
      login.tsx
      register.tsx
    (tabs)/
      _layout.tsx
      home.tsx
      referrals.tsx
      commissions.tsx
      payouts.tsx
      profile.tsx

  features/
    auth/
      components/
      schemas/
      services/
      hooks/
      types/
    affiliates/
      components/
      schemas/
      services/
      hooks/
      types/
    referrals/
      components/
      schemas/
      services/
      hooks/
      types/
    commissions/
      components/
      services/
      hooks/
      types/
    payouts/
      components/
      services/
      hooks/
      types/
    profile/
      components/
      services/
      hooks/
      types/

  components/
    ui/
    shared/
    feedback/
    layout/

  lib/
    api/
    auth/
    storage/
    formatters/
    utils/
    constants/

  stores/
  theme/
  types/

Adapt the structure to the actual project. Do not create empty directories or unnecessary abstractions merely to match this example.

Responsibilities:

- `app/`: Routes, navigation layouts, and screen entry points.
- `features/`: Feature-specific screens, components, API functions, validation schemas, hooks, and types.
- `components/ui/`: Reusable presentation components.
- `components/shared/`: Shared components used by multiple features.
- `lib/api/`: API client, request configuration, and response handling.
- `lib/auth/`: Authentication session utilities and related logic.
- `lib/storage/`: Secure storage abstractions.
- `stores/`: Small Zustand stores for genuinely shared client state.
- `theme/`: Colors, spacing, typography, radii, and other design tokens.

Keep screen components focused on rendering and user interaction. Move reusable business logic into appropriate services or hooks.

Avoid giant screens, circular dependencies, duplicated API logic, and unnecessary design patterns.

## 4. React Native and React Rules

- Use functional components and React hooks.
- Use TypeScript for components, API responses, navigation parameters, and business models.
- Enable strict TypeScript checking.
- Avoid `any` unless explicitly justified.
- Prefer reusable, focused components.
- Use `StyleSheet.create` or a consistent styling approach supported by the project.
- Do not use browser-specific HTML elements or APIs in React Native components.
- Use `View`, `Text`, `Pressable`, `TextInput`, `ScrollView`, `FlatList`, and other appropriate native components.
- Use `SafeAreaView` or the appropriate safe-area library for supported screens.
- Use `KeyboardAvoidingView` where necessary for forms.
- Avoid deeply nested component trees and unnecessary prop drilling.
- Do not use `useEffect` for derived state or calculations that can be performed directly.
- Avoid unnecessary re-renders and premature memoization.
- Clean up subscriptions, event listeners, and ongoing asynchronous operations when appropriate.
- Do not perform network requests directly during rendering.
- Handle component unmounting and stale requests safely.
- Use platform-specific behavior only when needed and document meaningful differences.

Do not assume that browser-oriented libraries will work in React Native. Verify package compatibility before installing dependencies.

## 5. Navigation and Application Flow

Use Expo Router with a clear separation between authentication routes and authenticated application routes.

Recommended user flow:

1. App launches.
2. Authentication/session state is checked.
3. Unauthenticated users see login or registration.
4. Authenticated users enter the affiliate dashboard.
5. Users navigate to referrals, commissions, payouts, and profile.
6. Logout clears the local session and returns the user to the authentication flow.

Requirements:

- Use a clear and consistent navigation hierarchy.
- Provide predictable back navigation.
- Avoid duplicate routes and unnecessary nested navigators.
- Prevent unauthenticated users from accessing protected screens through normal navigation.
- Handle expired sessions consistently.
- Restore valid sessions securely where supported by the authentication design.
- Display appropriate loading states during session restoration.
- Avoid redirect loops during startup or logout.
- Do not rely on hidden navigation tabs as the only access-control mechanism.
- Keep route parameters small and non-sensitive.
- Do not pass authentication tokens or sensitive payout information through navigation parameters.

The backend remains responsible for authorization regardless of which screen is accessible.

## 6. State Management with Zustand

Zustand is optional and should be introduced only when shared client-side state makes it useful.

Use local component state for:
- Opening or closing a modal.
- Temporary input values.
- Local UI selections.
- Small, isolated interactions.

Use Zustand where multiple components genuinely need shared client state, such as:
- Authentication/session status, if appropriate for the chosen architecture.
- Shared UI preferences.
- Cross-screen client-side workflow state.

Rules:

- Do not place all API responses into a single global store.
- Do not use Zustand as a replacement for the backend database.
- Do not treat client-side data as the authoritative source of commission or payout status.
- Avoid duplicating server-fetched data without a clear synchronization strategy.
- Use typed stores and selectors.
- Avoid unnecessary persistence.
- Never persist passwords, refresh tokens, or other sensitive credentials through ordinary Zustand persistence.
- Use secure storage for credentials according to the authentication design.
- Clear appropriate session and user-specific state on logout.

Keep the initial implementation simple. Add a global store only when there is a clear benefit.

## 7. Forms and Zod Validation

Zod validation is mandatory for user input and form boundaries.

Use React Hook Form with Zod for forms that need structured validation, error display, or controlled submission behavior.

Requirements:

1. Define schemas for registration, login, and any other forms that accept user input.
2. Infer TypeScript types from Zod schemas where appropriate.
3. Validate email addresses, required fields, string lengths, and field formats.
4. Trim and normalize input where appropriate.
5. Validate inputs before sending requests to the backend.
6. Show field-level error messages next to the relevant inputs.
7. Display safe, actionable server errors.
8. Prevent duplicate form submission while requests are pending.
9. Preserve recoverable form input when a request fails.
10. Configure suitable keyboard types and capitalization behavior.
11. Use appropriate `autoComplete`, `textContentType`, and secure text-entry settings where supported.
12. Avoid duplicating validation logic unnecessarily.

Frontend validation improves usability but does not replace backend validation. The backend must independently validate every request.

Do not trust client-supplied commission amounts, payout statuses, roles, or privileged fields.

## 8. Mobile UI/UX and Design System

Build a polished, modern affiliate application with a consistent visual design.

Use a centralized design-token system for:
- Colors.
- Typography.
- Font sizes and weights.
- Spacing.
- Border radii.
- Elevation and shadows.
- Status colors.
- Layout dimensions.

Create reusable UI components where they provide real value, including:

- Primary and secondary buttons.
- Text inputs.
- Form fields and validation messages.
- Cards.
- Status badges.
- Loading indicators and skeletons.
- Empty states.
- Error states.
- Confirmation dialogs or bottom sheets.
- List items.
- Screen headers.
- Currency and date displays.
- Toasts or inline notifications.

Prefer native-feeling mobile interactions over desktop-style UI patterns.

Requirements:

- Maintain a consistent information hierarchy.
- Use readable typography and comfortable spacing.
- Make primary actions easy to discover.
- Avoid cluttered screens and unnecessary decoration.
- Use icons consistently.
- Do not use emoji as substitutes for interface icons.
- Avoid excessive gradients, shadows, animations, and decorative elements.
- Provide clear visual feedback for taps and form submissions.
- Respect reduced-motion preferences where supported.
- Ensure that important information is readable without excessive scrolling.

## 9. Required Screens and Features

### Authentication

- Login screen.
- Registration screen.
- Session restoration and logout.
- Field validation and useful error messages.
- Loading and disabled states during submission.

Do not invent password recovery functionality if the backend does not support it. Add it only when the corresponding API contract is available.

### Home / Affiliate Dashboard

Display useful affiliate-specific information, such as:

- Total referrals.
- Successful conversions.
- Pending commissions.
- Approved or payable commissions.
- Total paid earnings.
- Current payout status, where applicable.

Use actual backend responses. If demo data is used during development, make that explicit and do not present fabricated values as real earnings.

Provide shortcuts to referral links, commission history, and payouts.

### Referral Screen

- Display the affiliate's referral code and link.
- Provide a copy-link action.
- Provide native sharing where appropriate.
- Show referral and conversion history.
- Display relevant status and timestamps.
- Handle empty states when there are no referrals.

Use the platform's clipboard and sharing APIs through compatible React Native or Expo libraries.

### Commission Screen

- Display commission amounts and statuses.
- Show relevant referral or conversion references.
- Display pending, approved, rejected, or paid states as supported by the backend.
- Provide date or status filters only when useful and supported.
- Format currency and timestamps consistently.
- Refresh data after returning from relevant workflows where appropriate.

The affiliate app should be read-only for commission decisions unless the backend and product requirements explicitly grant an affiliate a particular action.

### Payout Screen

- Display available, pending, processing, paid, and failed payout information as supported by the backend.
- Show payout history and amounts.
- Provide relevant payment references or masked destination information where permitted.
- Display safe, understandable failure messages.
- Do not expose full bank account details or other unnecessary sensitive data.
- Never show a payout as successful until the backend confirms the outcome.

### Profile and Settings

- Display relevant affiliate account information.
- Show the account status where appropriate.
- Provide logout.
- Provide payout information only when supported by the product and backend API.

Do not collect sensitive financial details unless the assignment's product requirements and backend contract explicitly require them.

## 10. Responsive Layouts and Device Compatibility

Support a range of Android device sizes, including compact phones and larger screens.

Requirements:

- Use flexible layouts and appropriate spacing.
- Handle system status bars, navigation bars, and safe areas.
- Avoid hardcoded dimensions that break on smaller screens.
- Keep primary actions reachable and touch-friendly.
- Ensure dialogs and forms fit the available viewport.
- Avoid horizontal overflow.
- Ensure long emails, identifiers, referral links, and error messages wrap or truncate appropriately.
- Support different text lengths and system font scaling.
- Test keyboard appearance and dismissal.
- Test scrolling when the keyboard is open.
- Verify portrait orientation unless landscape support is required.
- Handle Android back navigation predictably.
- Check behavior on at least one small and one larger Android viewport where possible.

Use `FlatList` or another appropriate virtualized list for potentially large referral, commission, and payout histories. Do not render large lists using a `ScrollView` containing hundreds of individual rows.

## 11. Accessibility

Follow established mobile accessibility practices and aim for WCAG 2.2 AA-aligned principles where applicable.

- Use accessible labels for interactive elements.
- Support Android TalkBack.
- Ensure logical focus and reading order.
- Provide visible and accessible validation feedback.
- Maintain sufficient text and control contrast.
- Do not communicate statuses through color alone.
- Use suitable touch-target sizes.
- Support reasonable font scaling.
- Avoid relying on gestures as the only way to perform important actions.
- Make dialogs and error feedback accessible.
- Use appropriate accessibility roles and states.
- Respect reduced-motion settings where supported.

Test critical flows with keyboard navigation where applicable and screen-reader support on Android when practical.

## 12. API Integration

Create a reusable, typed API client that communicates with the Express backend.

Requirements:

- Read the API base URL from configuration.
- Keep API calls in feature-specific service modules.
- Define request and response types based on the actual backend contract.
- Use consistent request and error-handling patterns.
- Handle network failures, timeouts, non-JSON responses, and unexpected responses safely.
- Handle HTTP status codes consistently.
- Avoid duplicating raw `fetch` calls across screens.
- Prevent unnecessary duplicate requests.
- Handle stale requests and race conditions appropriately.
- Refresh relevant data after successful mutations.
- Display meaningful loading, success, empty, and error states.
- Never replace a failed API request with a fabricated success response.
- Do not hardcode production API URLs.

For local Android development, remember that `localhost` inside the Android emulator usually refers to the emulator itself, not the development computer. Configure the appropriate development API address or use a reachable development server.

For a physical device, the backend must be reachable over the configured network or hosted environment.

Do not disable TLS certificate validation to work around networking issues.

## 13. Authentication and Secure Storage

Follow the backend's actual authentication contract.

- Use HTTPS in production.
- Never store passwords in the application.
- Do not hardcode secrets in the source code.
- Do not store access or refresh tokens in ordinary AsyncStorage or unencrypted Zustand persistence.
- Prefer platform-secure storage such as Expo SecureStore for credentials when appropriate.
- Use short-lived access tokens and the backend's supported refresh strategy.
- Handle expired or revoked sessions safely.
- Clear sensitive session data on logout.
- Do not log tokens or credentials.
- Do not expose tokens in navigation parameters or error messages.
- Avoid storing unnecessary personal or financial data locally.
- Do not assume client-side route protection provides backend security.

Implement token refresh only if the backend supports it. Handle concurrent unauthorized responses carefully to avoid multiple simultaneous refresh attempts.

If refresh fails or the session is revoked, clear the session safely and return the user to authentication.

## 14. Performance and Reliability

- Keep screen components focused and avoid unnecessary re-renders.
- Use virtualized lists for large datasets.
- Avoid unnecessary dependencies.
- Avoid fetching the same data repeatedly without reason.
- Clean up subscriptions and pending asynchronous operations appropriately.
- Provide feedback for slow network requests.
- Disable duplicate submissions while a mutation is pending.
- Handle offline or interrupted network requests gracefully.
- Do not assume an operation failed merely because the response timed out; the backend may have completed it.
- Avoid automatically retrying financial or state-changing operations unless the API supports safe idempotent retries.
- Optimize images and other assets.
- Keep startup and authentication restoration simple and predictable.
- Avoid unnecessary background processing.

## 15. Financial Data and State Integrity

- Display monetary values using a consistent currency and formatting policy.
- Keep raw monetary values separate from formatted display strings.
- Avoid floating-point arithmetic for financial calculations.
- Treat backend commission and payout amounts as authoritative.
- Never calculate or modify a payable amount as the source of truth on the client.
- Clearly distinguish pending, approved, processing, paid, rejected, and failed states where supported.
- Never optimistically display a payment as successful without backend confirmation.
- If an operation times out, refresh the authoritative status before offering a retry where practical.
- Prevent repeated taps from generating unnecessary duplicate requests.
- Use backend-supported idempotency mechanisms for state-changing operations when available.
- Show timestamps and references clearly enough to help users identify transactions.
- Do not expose sensitive payout information in logs, screenshots generated by the app, or unnecessary local storage.

## 16. Loading, Error, and Empty States

Every data-driven screen must handle:

- Initial loading.
- Pull-to-refresh or another suitable refresh interaction.
- Empty results.
- No results after filtering.
- Network errors.
- Authentication expiry.
- Server errors.
- Validation failures.
- Successful operations.
- Failed mutations.
- Stale data when relevant.

Use skeletons or loading indicators where useful. Do not leave users looking at blank screens while requests are pending.

Provide retry actions when appropriate. Avoid automatic retries for sensitive state-changing operations unless they are safe under the backend's idempotency contract.

Error messages should be understandable to users and must not expose raw stack traces, tokens, or database errors.

## 17. Testing Requirements

Write tests for:

- Zod form validation.
- Registration and login behavior.
- Authentication state restoration and logout.
- Protected navigation.
- API loading and error handling.
- Referral-link copy and share actions.
- Commission and payout status rendering.
- Empty and populated lists.
- Duplicate-submit prevention.
- Session expiration behavior.
- Critical component accessibility behavior.

At minimum, manually or automatically verify the happy path:

Register or log in → View referral link → View commissions → Open payout history → Verify updated information from the backend → Log out.

Use mocked API responses for isolated component tests. Do not claim real backend integration works unless it has been tested against the actual backend.

## 18. APK Build and Release Requirements

The final deliverable must be an installable Android APK.

- Configure the project so the APK can be built reproducibly.
- Document the required Node.js and package-manager versions.
- Document Expo SDK and Android build requirements.
- Use Expo Application Services (EAS Build) or another appropriate, documented Android build process.
- Ensure the generated artifact is an APK, not only an Android App Bundle (`.aab`).
- Configure the backend base URL for the intended demonstration environment.
- Verify that the installed APK can reach the backend.
- Test login, referral information, commission history, and payout history on a real device or emulator.
- Ensure the app does not depend on the development server to run.
- Avoid embedding secrets in the APK.
- Document the build command and how to reproduce the artifact.
- Share the actual APK or a valid download link in the final submission.

A successful development preview is not sufficient. The submitted APK must install and run independently.

## 19. Code Quality and Documentation

- Enable TypeScript strict mode.
- Keep naming conventions consistent.
- Avoid duplicated business logic.
- Prefer small, reusable components.
- Avoid giant screens and unnecessary abstractions.
- Avoid suppressing type errors.
- Do not leave critical actions as placeholder buttons.
- Ensure every visible action performs its advertised behavior.
- Keep dependencies compatible with the selected Expo SDK.
- Document important architectural decisions and non-obvious behavior.
- Run linting, type checking, tests, and the production-compatible build before completion.

Provide a README that covers:

- Prerequisites and installation.
- Environment configuration.
- Development commands.
- Backend API configuration.
- Authentication assumptions.
- Testing commands.
- APK build instructions.
- How to install and test the APK.
- Known limitations and future improvements.

## 20. Implementation Workflow

Follow this sequence:

1. Inspect the existing repository and assignment requirements.
2. Confirm the backend API contracts and authentication behavior.
3. Establish the project structure, theme, and navigation.
4. Implement authentication and secure session handling.
5. Build reusable UI components and common feedback states.
6. Implement the affiliate dashboard.
7. Implement referral-link, referral-history, and commission screens.
8. Implement payout history and profile screens.
9. Integrate the actual backend APIs.
10. Add validation, error handling, accessibility, and responsive behavior.
11. Write tests and run static checks.
12. Build the Android APK.
13. Install the APK and verify the core workflow independently of the development server.
14. Document setup, build instructions, and known limitations.

If the backend is not ready, use isolated development mocks temporarily. Clearly identify them and replace them with real API integration before declaring the assignment complete.

Do not generate the entire application blindly in one step. Work feature by feature, run the application frequently, and resolve errors before moving on.

## 21. Definition of Done

The mobile app is complete only when:

- It starts independently and builds successfully.
- Authentication and session handling work with the actual backend.
- Affiliates can view their referral link and relevant history.
- Commission and payout information reflects backend data.
- Forms validate input using Zod.
- Shared state is managed appropriately without unnecessary global stores.
- Secure storage is used for credentials where applicable.
- Loading, error, empty, and success states are implemented.
- Navigation and Android back behavior are predictable.
- The interface works on representative Android screen sizes.
- Critical screens are accessible and touch-friendly.
- Critical workflows have been tested.
- An installable APK has been generated and verified.
- The README explains configuration, API connectivity, testing, and APK installation.

Prioritize a complete, reliable affiliate experience over unnecessary features, elaborate animations, or excessive abstraction.