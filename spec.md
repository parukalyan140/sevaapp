# SevaApp - Local Services & Worker Platform

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Phone number login with OTP verification
- Aadhaar number entry (for identity verification display)
- Customer and Worker role selection at signup
- Referral system: per referral Rs.30 added to wallet
- In-app Wallet (minimum Rs.10 to start using services)
- 10 Service categories:
  1. AC Repair, Fridge, Washing Machine
  2. Dropping / Pickup
  3. Grocery Delivery
  4. Food Delivery
  5. Cleaning Work
  6. Medicine Delivery
  7. Contact Worker (Mestri, Painters, Kulli Workers etc.)
  8. Drivers
  9. Petrol Delivery Anywhere
  10. Custom / Other (user can add their own service)
- Hourly rate tracking per worker per service
- When payment is made by hand (cash), worker logs hours worked
- Automatic commission deduction per hour worked:
  - Platform commission % cut from worker earnings
  - GST % cut (18%) shown separately
  - Commission goes to admin bank account (PhonePe QR - Ms Navuru Parvathi)
  - GST amount tracked (for government)
- Worker earnings breakdown: gross pay, commission deducted, GST deducted, net pay
- Customer view: service booking, worker assignment, payment logging
- Admin QR Code page: shows PhonePe QR for commission collection
- Referral code generation per user
- Dashboard for worker: bookings, hours, earnings, wallet balance
- Dashboard for customer: active bookings, service history, wallet balance

### Modify
- Nothing (new project)

### Remove
- Nothing (new project)

## Implementation Plan
1. Backend: User model with phone, aadhaar, role (customer/worker), wallet balance, referral code
2. Backend: Service categories (10 fixed + custom)
3. Backend: Booking/Job model with worker, customer, service type, hourly rate, hours worked, status
4. Backend: Payment recording - commission % and GST % calculation on hours * hourly rate
5. Backend: Referral tracking - Rs.30 per successful referral
6. Backend: Wallet management - add/deduct balance
7. Backend: Admin commission tracking (total commission earned, GST collected)
8. Frontend: Phone + OTP login screen
9. Frontend: Aadhaar entry + role selection (Customer/Worker)
10. Frontend: Home screen with 10 service category cards
11. Frontend: Worker profile with hourly rate setting
12. Frontend: Booking flow - select service, find worker, confirm
13. Frontend: Payment logging (cash payment with hours input, auto-calculate commission+GST)
14. Frontend: Wallet screen with balance, referral code, referral link
15. Frontend: Admin page with PhonePe QR code for commission
16. Frontend: Worker dashboard - bookings, earnings breakdown
17. Frontend: Customer dashboard - booking history

## UX Notes
- Telugu + English bilingual labels preferred
- Mobile-first design (most users on phones)
- Clean, simple UI - workers may not be tech-savvy
- Show commission and GST clearly in payment breakdown
- PhonePe QR code prominently shown on admin/payment page
- Wallet balance shown on home screen header
- Service categories as large icon cards for easy tapping
