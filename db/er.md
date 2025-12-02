```mermaid
erDiagram
    Users {
        text id PK
    }
    Accounts {
        text provider PK
        text providerAccountId PK
        text userId FK
    }
    Sessions {
        text sessionToken PK
        text userId FK
    }
    VerificationTokens {
        text identifier PK
        text token PK
    }
    BankAccounts {
        text id PK
    }
    APILog {
        text id PK
    }
    Merchant {
        text id PK
        text bankAccountId FK
    }
    MerchantMember {
        text id PK
        text userId FK
        text merchantId FK
    }
    MerchantStore {
        text id PK
        text merchantId FK
    }
    MerchantStoreMember {
        text id PK
        text merchantStoreId FK
        text userId FK
    }
    Payment {
        text id PK
        text userAccountId FK
        text merchantId FK
        text merchantStoreId FK
        text referencePaymentId FK
        text paymentOrderId FK
        text paymentOrderTokenId FK
        text pointEventId FK
        text pointRewardId FK
        text pointRewardShipmentId FK
    }
    PaymentTransaction {
        text id PK
        text paymentId FK
        text merchantId FK
        text merchantStoreId FK
        text userAccountId FK
        text referencePaymentTransactionId FK
    }
    PaymentOrder {
        text id PK
        text userAccountId FK
    }
    PaymentOrderToken {
        text id PK
        text paymentOrderId FK
    }
    PointCategory {
        text id PK
    }
    PointEvent {
        text id PK
        text pointCategoryId FK
    }
    PointReward {
        text id PK
    }
    PointRewardShipment {
        text id PK
        text pointRewardId FK
    }
    ProviderMember {
        text id PK
        text userId FK
    }
    ProviderAlert {
        text id PK
    }
    ProviderCardStock {
        text id PK
    }
    ProviderCardStockUpload {
        text id PK
        text uploadedById FK
    }
    UserAccount {
        text id PK
        text userId FK
    }
    UserPersonalization {
        text id PK
        text userAccountId FK
    }
    UserChildren {
        text id PK
        text userPersonalizationId FK
    }
    UserAccountCard {
        text id PK
        text userAccountId FK
    }

    Users ||--o{ Accounts : has
    Users ||--o{ Sessions : has
    Users ||--o{ ProviderMember : has
    Users ||--o{ ProviderCardStockUpload : has
    Users ||--o{ MerchantMember : has
    Users ||--o{ MerchantStoreMember : has
    Users ||--o{ UserAccount : has
    BankAccounts ||--o{ Merchant : has
    Merchant ||--o{ MerchantMember : has
    Merchant ||--o{ MerchantStore : has
    Merchant ||--o{ Payment : has
    MerchantStore ||--o{ MerchantStoreMember : has
    MerchantStore ||--o{ Payment : has
    MerchantStore ||--o{ PaymentTransaction : has
    UserAccount ||--o{ Payment : has
    UserAccount ||--o{ PaymentTransaction : has
    UserAccount ||--o{ PaymentOrder : has
    UserAccount ||--o{ UserPersonalization : has
    UserAccount ||--o{ UserAccountCard : has
    Payment ||--o{ PaymentTransaction : has
    PaymentOrder ||--o{ Payment : has
    PaymentOrder ||--o{ PaymentOrderToken : has
    PointCategory ||--o{ PointEvent : has
    PointEvent ||--o{ Payment : has
    PointReward ||--o{ Payment : has
    PointReward ||--o{ PointRewardShipment : has
    PointRewardShipment ||--o{ Payment : has
    UserPersonalization ||--o{ UserChildren : has
```
