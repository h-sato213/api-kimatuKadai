create table upload(
    u_id serial primary key,
    title varchar(255),
    user_id integer not null references users on delete cascade,
    parent_id integer,
    created_at timestamp default CURRENT_TIMESTAMP,
    view integer default 0
);

create table users(
    user_id serial primary key,
    username varchar(255) not null unique,
    password varchar(60)  not null,
    created_at timestamp default CURRENT_TIMESTAMP
);

create table favorites (
    user_id integer not null,
    u_id integer not null,
    created_at timestamp default current_timestamp,
    primary key (user_id, u_id),
    foreign key (user_id) references users(user_id) on delete cascade,
    foreign key (u_id) references upload(u_id) on delete cascade
)