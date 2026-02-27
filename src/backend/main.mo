import Map "mo:core/Map";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Text "mo:core/Text";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module Booking {
    public func compareByCustomer(booking1 : Booking, booking2 : Booking) : Order.Order {
      Nat.compare(booking1.customerId, booking2.customerId);
    };

    public func compareByWorker(booking1 : Booking, booking2 : Booking) : Order.Order {
      Nat.compare(booking1.workerId, booking2.workerId);
    };
  };

  var bookingIdCounter = 0;

  public type ServiceCategory = {
    #acRepair;
    #droppingPickup;
    #groceryDelivery;
    #foodDelivery;
    #cleaning;
    #medicineDelivery;
    #contactWorker;
    #drivers;
    #petrolDelivery;
    #custom;
  };

  public type Booking = {
    id : Nat;
    customerId : Nat;
    workerId : Nat;
    serviceCategory : ServiceCategory;
    notes : Text;
    status : {
      #pending;
      #active;
      #completed;
      #cancelled;
    };
    hoursWorked : Nat;
    grossAmount : Float;
    commissionAmount : Float;
    gstAmount : Float;
    workerNetPay : Float;
  };

  public type WorkerProfile = {
    id : Nat;
    name : Text;
    aadhar : Text;
    role : { #customer; #worker };
    phone : Text;
    serviceCategory : ServiceCategory;
    hourlyRate : Nat;
    available : Bool;
    totalEarned : Float;
    totalCommissionPaid : Float;
    totalGSTPaid : Float;
  };

  public type UserProfile = {
    id : Nat;
    name : Text;
    aadhar : Text;
    role : { #customer; #worker };
    phone : Text;
    walletBalance : Float;
    referralCode : Text;
    referredBy : ?Text;
  };

  var nextUserId = 1;
  var nextWorkerId = 1;

  let users = Map.empty<Nat, UserProfile>();
  let workers = Map.empty<Nat, WorkerProfile>();
  let bookings = Map.empty<Nat, Booking>();
  let principalToUserId = Map.empty<Principal, Nat>();
  let principalToWorkerId = Map.empty<Principal, Nat>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var adminStats : {
    totalCommission : Float;
    totalGST : Float;
    phonePeQRUrl : Text;
  } = {
    totalCommission = 0.0;
    totalGST = 0.0;
    phonePeQRUrl = "";
  };

  let referrals = Map.empty<Text, Nat>();
  let referredAmounts = Map.empty<Text, Float>();

  // Helper function to get user ID from caller
  private func getUserIdFromCaller(caller : Principal) : ?Nat {
    principalToUserId.get(caller);
  };

  // Helper function to get worker ID from caller
  private func getWorkerIdFromCaller(caller : Principal) : ?Nat {
    principalToWorkerId.get(caller);
  };

  public shared ({ caller }) func createUserProfile(name : Text, aadhar : Text, role : { #customer; #worker }, phone : Text, referralCode : Text, _referredBy : ?Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };

    // Check if caller already has a profile
    switch (principalToUserId.get(caller)) {
      case (?_) { Runtime.trap("User profile already exists for this principal") };
      case null {};
    };

    let userId = nextUserId;
    let profile : UserProfile = {
      id = userId;
      name;
      aadhar;
      role;
      phone;
      walletBalance = 0.0;
      referralCode;
      referredBy = _referredBy;
    };
    users.add(userId, profile);
    principalToUserId.add(caller, userId);
    nextUserId += 1;
    userId;
  };

  public shared ({ caller }) func createWorkerProfile(name : Text, aadhar : Text, phone : Text, serviceCategory : ServiceCategory, hourlyRate : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create worker profiles");
    };

    // Check if caller already has a worker profile
    switch (principalToWorkerId.get(caller)) {
      case (?_) { Runtime.trap("Worker profile already exists for this principal") };
      case null {};
    };

    let workerId = nextWorkerId;
    let profile : WorkerProfile = {
      id = workerId;
      name;
      aadhar;
      role = #worker;
      phone;
      serviceCategory;
      hourlyRate;
      available = true;
      totalEarned = 0.0;
      totalCommissionPaid = 0.0;
      totalGSTPaid = 0.0;
    };
    workers.add(workerId, profile);
    principalToWorkerId.add(caller, workerId);
    nextWorkerId += 1;
    workerId;
  };

  public shared ({ caller }) func createBooking(customerId : Nat, workerId : Nat, serviceCategory : ServiceCategory, notes : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create bookings");
    };

    // Verify caller is the customer creating the booking
    let callerUserId = switch (getUserIdFromCaller(caller)) {
      case null { Runtime.trap("Caller does not have a user profile") };
      case (?id) { id };
    };

    if (callerUserId != customerId) {
      Runtime.trap("Unauthorized: Can only create bookings for yourself");
    };

    // Verify worker exists
    switch (workers.get(workerId)) {
      case null { Runtime.trap("Worker does not exist") };
      case (?_) {};
    };

    let bookingId = bookingIdCounter;
    let booking : Booking = {
      id = bookingId;
      customerId;
      workerId;
      serviceCategory;
      notes;
      status = #pending;
      hoursWorked = 0;
      grossAmount = 0.0;
      commissionAmount = 0.0;
      gstAmount = 0.0;
      workerNetPay = 0.0;
    };
    bookings.add(bookingId, booking);
    bookingIdCounter += 1;
    bookingId;
  };

  public shared ({ caller }) func updateBooking(id : Nat, status : { #pending; #active; #completed; #cancelled }, hoursWorked : Nat, grossAmount : Float, commissionAmount : Float, gstAmount : Float, workerNetPay : Float) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update bookings");
    };

    let booking = switch (bookings.get(id)) {
      case (null) { Runtime.trap("Booking does not exist") };
      case (?b) { b };
    };

    // Verify caller is either the customer, worker, or admin
    let callerUserId = getUserIdFromCaller(caller);
    let callerWorkerId = getWorkerIdFromCaller(caller);
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);

    let authorized = isAdmin or 
                     (switch (callerUserId) { case (?id) { id == booking.customerId }; case null { false } }) or
                     (switch (callerWorkerId) { case (?id) { id == booking.workerId }; case null { false } });

    if (not authorized) {
      Runtime.trap("Unauthorized: Can only update your own bookings");
    };

    let updatedBooking : Booking = {
      booking with
      status;
      hoursWorked;
      grossAmount;
      commissionAmount;
      gstAmount;
      workerNetPay;
    };
    bookings.add(id, updatedBooking);
  };

  public query ({ caller }) func getAllBookings() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all bookings");
    };
    bookings.values().toArray();
  };

  public query ({ caller }) func getBookingsByCustomer(customerId : Nat) : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };

    // Verify caller is the customer or admin
    let callerUserId = getUserIdFromCaller(caller);
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);

    if (not isAdmin) {
      switch (callerUserId) {
        case null { Runtime.trap("Caller does not have a user profile") };
        case (?id) {
          if (id != customerId) {
            Runtime.trap("Unauthorized: Can only view your own bookings");
          };
        };
      };
    };

    bookings.values().toArray().filter(func(b) { b.customerId == customerId });
  };

  public query ({ caller }) func getBookingsByWorker(workerId : Nat) : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };

    // Verify caller is the worker or admin
    let callerWorkerId = getWorkerIdFromCaller(caller);
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);

    if (not isAdmin) {
      switch (callerWorkerId) {
        case null { Runtime.trap("Caller does not have a worker profile") };
        case (?id) {
          if (id != workerId) {
            Runtime.trap("Unauthorized: Can only view your own bookings");
          };
        };
      };
    };

    bookings.values().toArray().filter(func(b) { b.workerId == workerId });
  };

  public query ({ caller }) func getBooking(id : Nat) : async Booking {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };

    let booking = switch (bookings.get(id)) {
      case (null) { Runtime.trap("Booking does not exist") };
      case (?b) { b };
    };

    // Verify caller is customer, worker, or admin
    let callerUserId = getUserIdFromCaller(caller);
    let callerWorkerId = getWorkerIdFromCaller(caller);
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);

    let authorized = isAdmin or 
                     (switch (callerUserId) { case (?id) { id == booking.customerId }; case null { false } }) or
                     (switch (callerWorkerId) { case (?id) { id == booking.workerId }; case null { false } });

    if (not authorized) {
      Runtime.trap("Unauthorized: Can only view your own bookings");
    };

    booking;
  };

  public query ({ caller }) func getWorkersByCategory(category : ServiceCategory) : async [WorkerProfile] {
    // Public query - anyone can search for workers
    workers.values().toArray().filter(func(w) { w.serviceCategory == category });
  };

  public query ({ caller }) func getWorker(id : Nat) : async WorkerProfile {
    // Public query - anyone can view worker profiles
    switch (workers.get(id)) {
      case (null) { Runtime.trap("Worker does not exist") };
      case (?w) { w };
    };
  };

  public query ({ caller }) func getAdminStats() : async {
    totalCommission : Float;
    totalGST : Float;
    phonePeQRUrl : Text;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view admin stats");
    };
    adminStats;
  };

  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    let iter = users.values();
    let list = List.empty<UserProfile>();
    iter.forEach(
      func(user) {
        list.add(user);
      }
    );
    list.toArray();
  };

  public shared ({ caller }) func updateAdminQR(url : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update QR code");
    };
    adminStats := {
      adminStats with
      phonePeQRUrl = url;
    };
  };

  public query ({ caller }) func getReferralsByCode(code : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view referral stats");
    };
    switch (referrals.get(code)) {
      case (null) { 0 };
      case (?count) { count };
    };
  };

  public shared ({ caller }) func updateUserProfile(id : Nat, walletBalance : Float) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };

    // Verify caller owns this profile or is admin
    let callerUserId = getUserIdFromCaller(caller);
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);

    if (not isAdmin) {
      switch (callerUserId) {
        case null { Runtime.trap("Caller does not have a user profile") };
        case (?callerId) {
          if (callerId != id) {
            Runtime.trap("Unauthorized: Can only update your own profile");
          };
        };
      };
    };

    let user = switch (users.get(id)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?u) { u };
    };

    let updatedUser : UserProfile = {
      user with
      walletBalance;
    };
    users.add(id, updatedUser);
  };

  public query ({ caller }) func getReferralAmount(code : Text) : async Float {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view referral amounts");
    };
    switch (referredAmounts.get(code)) {
      case (null) { 0.0 };
      case (?amount) { amount };
    };
  };

  public query ({ caller }) func getAllWorkers() : async [WorkerProfile] {
    // Public query - anyone can view all workers
    let iter = workers.values();
    let list = List.empty<WorkerProfile>();
    iter.forEach(
      func(worker) {
        list.add(worker);
      }
    );
    list.toArray();
  };

  // Required frontend functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    switch (getUserIdFromCaller(caller)) {
      case null { null };
      case (?userId) { users.get(userId) };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (principalToUserId.get(user)) {
      case null { null };
      case (?userId) { users.get(userId) };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    
    // Verify caller owns this profile
    switch (getUserIdFromCaller(caller)) {
      case null { Runtime.trap("Caller does not have a user profile") };
      case (?userId) {
        if (userId != profile.id) {
          Runtime.trap("Unauthorized: Can only update your own profile");
        };
        users.add(userId, profile);
      };
    };
  };
};
