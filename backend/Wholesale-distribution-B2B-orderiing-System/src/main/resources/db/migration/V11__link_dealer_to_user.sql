ALTER TABLE dealers
    ADD COLUMN user_id BIGINT NULL;

ALTER TABLE dealers
    ADD CONSTRAINT uk_dealers_user_id UNIQUE (user_id);

ALTER TABLE dealers
    ADD CONSTRAINT fk_dealers_user
        FOREIGN KEY (user_id)
            REFERENCES users(id);