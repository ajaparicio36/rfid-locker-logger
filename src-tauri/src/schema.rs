// @generated automatically by Diesel CLI.

diesel::table! {
    admins (id) {
        id -> Integer,
        name -> Text,
        email -> Text,
        password_hash -> Text,
        created_at -> Timestamp,
        updated_at -> Timestamp,
    }
}

diesel::table! {
    locker_logs (id) {
        id -> Integer,
        student_id -> Integer,
        locker_id -> Integer,
        login_time -> Timestamp,
        logout_time -> Nullable<Timestamp>,
        status -> Text,
        created_at -> Timestamp,
        updated_at -> Timestamp,
    }
}

diesel::table! {
    lockers (id) {
        id -> Integer,
        rfid_hash -> Text,
        created_at -> Timestamp,
        locker_number -> Nullable<Text>,
    }
}

diesel::table! {
    students (id) {
        id -> Integer,
        rfid_hash -> Text,
        full_name -> Text,
        id_number -> Text,
        created_at -> Timestamp,
        updated_at -> Timestamp,
    }
}

diesel::joinable!(locker_logs -> lockers (locker_id));
diesel::joinable!(locker_logs -> students (student_id));

diesel::allow_tables_to_appear_in_same_query!(admins, locker_logs, lockers, students,);
