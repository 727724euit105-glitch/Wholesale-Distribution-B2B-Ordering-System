CREATE TABLE payments (
                          id BIGINT NOT NULL AUTO_INCREMENT,
                          dealer_id BIGINT NOT NULL,
                          amount DECIMAL(15,2) NOT NULL,
                          payment_date DATETIME NOT NULL,

                          PRIMARY KEY (id),

                          CONSTRAINT fk_payments_dealer
                              FOREIGN KEY (dealer_id)
                                  REFERENCES dealers(id)
);