# Database Management Guide

## Overview

Your bowel movement tracking app uses **Supabase** as the database backend with a custom service layer. We've set up a type-safe database service that handles all CRUD operations without needing an ORM like Drizzle or Prisma.

## Why No ORM?

- ✅ **Supabase Client is Sufficient**: Built-in TypeScript support and real-time capabilities
- ✅ **React Native Compatibility**: No compatibility issues with mobile platforms
- ✅ **Smaller Bundle Size**: Lighter app without additional ORM dependencies
- ✅ **Supabase Features**: Keep access to real-time subscriptions, RLS policies, and auth integration

## Database Setup

### 1. Environment Variables
Your `.env` file now contains:
```env
EXPO_PUBLIC_SUPABASE_URL=https://zvtvbbrdtquoyxyngclr.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_ACCESS_TOKEN=your_access_token
```

### 2. Run Migrations
You have two options to set up your database:

#### Option A: Use the Setup Component (Recommended)
Add the DatabaseSetup component to any screen temporarily:
```tsx
import DatabaseSetup from '@/components/DatabaseSetup';

// Add to your component
<DatabaseSetup />
```

#### Option B: Manual SQL Execution
Copy the SQL from `database-schema.sql` and run it in your Supabase SQL editor.

## Using the Database Service

### Import the Service
```tsx
import { db } from '@/lib/database';
```

### Basic Operations

#### Create a Bowel Movement
```tsx
const newMovement = await db.createBowelMovement({
  user_id: user.id,
  success: true,
  strain_level: 3,
  bristol_type: 4,
  duration_minutes: 5,
  notes: 'Feeling good today',
  logged_at: new Date().toISOString()
});
```

#### Get User's Movements
```tsx
// Get all movements
const movements = await db.getBowelMovements(user.id);

// Get limited results
const recentMovements = await db.getBowelMovements(user.id, 10);

// Get by date range
const weekMovements = await db.getBowelMovementsByDateRange(
  user.id,
  '2024-01-01T00:00:00Z',
  '2024-01-07T23:59:59Z'
);
```

#### Update a Movement
```tsx
const updated = await db.updateBowelMovement(movementId, {
  strain_level: 4,
  notes: 'Updated notes'
});
```

#### Delete a Movement
```tsx
await db.deleteBowelMovement(movementId);
```

### User Preferences
```tsx
// Get preferences
const prefs = await db.getUserPreferences(user.id);

// Create preferences
const newPrefs = await db.createUserPreferences(user.id, {
  daily_reminder_enabled: true,
  show_bristol_chart: true
});

// Update preferences
const updatedPrefs = await db.updateUserPreferences(user.id, {
  daily_reminder_time: '08:00:00'
});
```

### Real-time Subscriptions
```tsx
const subscription = db.subscribeToBowelMovements(user.id, (payload) => {
  console.log('Real-time update:', payload);
  // Handle real-time changes
});

// Don't forget to unsubscribe
subscription.unsubscribe();
```

## Database Schema

### Tables

#### `bowel_movements`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key to auth.users)
- `created_at` (Timestamp)
- `logged_at` (Timestamp)
- `success` (Boolean)
- `strain_level` (Integer 1-5, Optional)
- `bristol_type` (Integer 1-7, Optional)
- `duration_minutes` (Integer, Optional)
- `notes` (Text, Optional)
- `updated_at` (Timestamp)

#### `user_preferences`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key to auth.users)
- `daily_reminder_enabled` (Boolean)
- `daily_reminder_time` (Time)
- `show_bristol_chart` (Boolean)
- `show_strain_level` (Boolean)
- `show_duration` (Boolean)
- `require_auth_for_view` (Boolean)

### Security
- **Row Level Security (RLS)** enabled on all tables
- Users can only access their own data
- Automatic `updated_at` timestamp triggers

## Error Handling

The database service includes comprehensive validation:
- Input sanitization
- Type checking
- Range validation (strain levels 1-5, Bristol types 1-7)
- Length limits on text fields
- Proper error messages

## Migration Management

Use the `MigrationService` for database management:

```tsx
import { runMigrations, seedData, resetDatabase } from '@/lib/migration';

// Set up database
await runMigrations();

// Add seed data (if needed)
await seedData();

// Reset database (destructive!)
await resetDatabase();
```

## Best Practices

1. **Always use the database service** instead of direct Supabase calls
2. **Handle errors gracefully** with try-catch blocks
3. **Use TypeScript types** from `@/types/bowel-movement`
4. **Validate user input** before sending to database
5. **Use real-time subscriptions** for live updates
6. **Clean up subscriptions** to prevent memory leaks

## Troubleshooting

### Common Issues

1. **Migration fails**: Check your service role key in `.env`
2. **RLS errors**: Ensure user is authenticated
3. **Type errors**: Import types from `@/types/bowel-movement`
4. **Connection issues**: Verify Supabase URL and keys

### Health Check
```tsx
const isHealthy = await db.healthCheck();
console.log('Database healthy:', isHealthy);
```

This setup gives you a robust, type-safe database layer without the complexity of an ORM!