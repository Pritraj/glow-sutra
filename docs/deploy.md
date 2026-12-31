# Deploy to GoDaddy

Every push to `main` runs `npm ci` and `npm run check` in GitHub Actions. When that passes, the built files are uploaded over FTPS to GoDaddy. Pull requests run the same checks but never deploy.

## GitHub secrets

Add these under **Settings > Secrets and variables > Actions > New repository secret**:

| Name | Value |
| --- | --- |
| `FTP_HOST` | The FTP server host name from GoDaddy, for example `example.com` or the server host shown in cPanel. |
| `FTP_USER` | The FTP account user name, usually shown as `user@example.com`. |
| `FTP_PASSWORD` | The password for that FTP account. |
| `FTP_REMOTE_DIR` | The folder to publish to, relative to the FTP account home, for example `public_html` or `public_html/glow-sutra`. |

Secret values are never stored in this repository. Pull requests from forks cannot read repository secrets.

## Where to find the GoDaddy values

1. Sign in to GoDaddy and open **Web Hosting > Manage > cPanel** (or **Hosting Manager**).
2. Open **FTP Accounts**.
3. Use the **FTP server** / **Connect** details shown there for `FTP_HOST`. GoDaddy shared hosting uses FTPS on port 21.
4. Use the FTP account's user name for `FTP_USER`. Create a dedicated FTP account for the website if you prefer not to use the main cPanel account.
5. Set or reset that account's password and use it for `FTP_PASSWORD`.
6. Find the website document root in **File Manager**, usually `public_html` for the main domain. Use that path (or a subfolder such as `public_html/glow-sutra`) for `FTP_REMOTE_DIR`.

## When secrets are missing

If any of the four secrets is not set, the deploy step is skipped with a notice in the workflow log and the run stays green. The checks still run on every push and pull request.

## What the deploy does

- Uploads only the built site files, overwriting files with the same path.
- Never deletes files on the server that the build did not create.
- Uses explicit FTPS (TLS) and creates missing folders on the server as needed.
- Runs in the `godaddy-deploy-<ref>` concurrency group so two deploys do not run at the same time.
- Pins every GitHub Action to a full commit SHA.
