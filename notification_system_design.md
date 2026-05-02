# Campus Notification System Design

## Stage 1: Problem Understanding

### Objective
The system needs to fetch campus notifications from an API, present every notification in a readable stream, and maintain a separate "priority inbox" that surfaces the most important notifications first.

### Notification Input Assumptions
- Each notification contains a type, message, and timestamp.
- Supported types are `Placement`, `Result`, and `Event`.
- Notifications can arrive out of order, so ranking cannot rely on fetch order alone.

### Priority Logic
The ranking rule is:

1. `Placement`
2. `Result`
3. `Event`

If two notifications have the same type, the one with the latest timestamp should appear first.

### How Top N Priority Notifications Are Identified
The frontend normalizes every incoming record into a consistent internal model, then performs a deterministic comparison:

- Convert the notification type into a numeric weight.
- Compare weight first.
- If weight is equal, compare timestamps in descending order.
- Select the first `N` items from the sorted result.

This gives predictable output even if the upstream API changes field names or record order.

### Efficient Handling of Continuous Incoming Notifications
For a live campus stream, a full re-sort on every new notification can become wasteful. A production-friendly approach is:

- Normalize each notification once when it arrives.
- Store notifications in a keyed registry by id so duplicates can be merged instead of appended.
- Keep a lightweight ranked structure for the priority inbox.
- Insert new records into the ranked structure using the same comparator instead of rebuilding the entire list.
- Keep pagination derived from the current filtered list so the UI only renders the visible window.

If traffic becomes very high, the next optimization step is a bounded priority structure such as a min-heap for the top `N` inbox, while the full stream can stay in a paginated array or virtualized list.

## Stage 2: Frontend Implementation

### Stack Choice
- React
- TypeScript
- Vite for local development on `http://localhost:3000`
- Material UI for all UI components

### Routes
- `/` for the complete notification stream
- `/priority` for the ranked priority inbox

### Key Features

#### 1. Fetch Notifications from API
The frontend attempts to fetch from:

`http://20.207.122.201/evaluation-service/notifications`

Because the endpoint currently requires an authorization header, the app includes graceful fallback behavior with a demo dataset so the interface remains fully testable and presentable in local development.

#### 2. All Notifications View
The stream page shows:
- Type
- Message
- Timestamp
- Read or unread visual state

#### 3. Priority Inbox View
The priority page applies the required ranking logic and displays the top `N` notifications using the same filters and pagination controls. The `top` value is configurable from the UI and persisted in the query string for reproducible review links.

#### 4. Filtering
Users can filter by:
- Event
- Result
- Placement

The filter state is synchronized with the URL query string so navigation remains shareable and predictable.

#### 5. Pagination
The application reads `limit` and `page` from query params, slices the current filtered dataset on the client, and keeps the UI in sync with browser navigation.

#### 6. Read vs Unread
Read state is persisted in local storage. Once a user opens a notification card, the card is marked as read and remains visually toned down across refreshes.

The interface also supports a bulk "mark visible as read" action so large batches can be managed quickly during busy campus hours.

#### 7. Continuous Incoming Notification Handling
To support an active feed, the frontend includes:
- manual refresh
- optional auto refresh polling
- last sync timestamp
- deterministic re-ranking after every refresh

This gives a practical demonstration of how the UI behaves when notifications keep arriving.

#### 8. Logging Middleware
A reusable `log(stack, level, package, message)` middleware is wired into:
- API requests
- Fetch failures
- Hook lifecycle transitions
- Page lifecycle transitions
- Component interactions
- Filter and pagination actions
- Auto-refresh toggles
- Manual refresh actions
- Bulk read actions
- Read-state updates

### UI Direction
The interface is designed as a campus operations dashboard rather than a generic list:
- warm neutral cards
- high-contrast unread emphasis
- responsive two-column summary shell on larger screens
- minimal but distinctive Material UI styling

### Error and Empty States
- Loading spinner while data is being fetched
- Friendly error banner when the remote API cannot be used
- Empty state card when filters remove all notifications

### Production Readiness Notes
- Normalization isolates the UI from backend field-shape drift
- Logging is centralized and reusable
- Query-string driven pagination makes the views bookmarkable
- Read state persistence improves continuity for repeat users
- The design leaves room for upgrading the data layer to polling, SSE, or WebSocket feeds later

### Screenshots
<img width="1890" height="945" alt="Screenshot 2026-05-02 114954" src="https://github.com/user-attachments/assets/10148967-b8f1-4199-b878-6f7f73599439" />
<br><br>
<img width="1885" height="947" alt="Screenshot 2026-05-02 115006" src="https://github.com/user-attachments/assets/11195e9e-4e4e-49b1-9813-1dad9415b32b" />
<br><br>
<img width="1878" height="935" alt="Screenshot 2026-05-02 115018" src="https://github.com/user-attachments/assets/acec2b1e-5b12-439a-8d2e-37452500b82f" />
<br><br>
<img width="1875" height="945" alt="Screenshot 2026-05-02 115029" src="https://github.com/user-attachments/assets/e25187ce-8472-4b5d-b023-c7e073b18a20" />

