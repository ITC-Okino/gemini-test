# リポジトリのfork & 同期手順

各自治体向けの専用リポジトリでは、machipo-coreのリポジトリをフォークして定期的に同期できるようにします。
そのためのforkと同期の手順を記載します。

## 前提

- fork元は、prodブランチ（公開用のブランチ）とします。
- fork先は、defaultのmainブランチとします。

# 手順

例として、https://github.com/parque-inc/komapo.git へフォークする手順を記載します。

1. リポジトリをcloneする

```sh
# prodブランチを指定してクローン
git clone -b prod https://github.com/parque-inc/machipo-core.git komapo
cd komapo
```

2. リモートリポジトリの設定を変更する

```sh
# 現在のリモートリポジトリを確認
git remote -v

# originの向き先を新しいリポジトリに変更
git remote set-url origin https://github.com/parque-inc/komapo.git

# 元のリポジトリをupstreamとして追加
git remote add upstream https://github.com/parque-inc/machipo-core.git

# リモートリポジトリの設定を確認
git remote -v
```

3. ブランチ名を変更して新しいリポジトリにプッシュする

```sh
# 現在のブランチ名を確認
git branch

# prodブランチをmainブランチに変更
git branch -m prod main

# 新しいリポジトリにmainブランチとしてプッシュ
git push -u origin main

# 全てのタグをプッシュ
git push -u origin --tags
```

4. upstreamから最新の変更を取得する

```sh
# upstreamの最新情報を取得
git fetch upstream

# upstreamのprodブランチの変更をローカルのmainブランチにマージ
git checkout main
git merge upstream/prod

# コンフリクトがある場合は解決する

# 変更を新しいリポジトリにプッシュ
git push origin main
```

5. 定期的に元のリポジトリの変更を取り込む

```sh
git fetch upstream
git checkout main
git merge upstream/prod
git push origin main
```
