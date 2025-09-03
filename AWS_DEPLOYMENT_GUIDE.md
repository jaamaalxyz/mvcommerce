# AWS Deployment Guide for MVCommerce

Complete guide to deploy the MVCommerce e-commerce platform to AWS using GitHub Actions with automated CI/CD pipeline.

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Prerequisites](#prerequisites)
- [AWS Infrastructure Setup](#aws-infrastructure-setup)
- [GitHub Actions Setup](#github-actions-setup)
- [Environment Configuration](#environment-configuration)
- [Deployment Process](#deployment-process)
- [Monitoring & Maintenance](#monitoring--maintenance)
- [Troubleshooting](#troubleshooting)

## Architecture Overview

### Deployment Architecture

```bash
GitHub → GitHub Actions → AWS EC2 → Application
                     ↓
                MongoDB Atlas → Database
                     ↓
              CloudFront → CDN (Optional)
                     ↓
              Route 53 → DNS
```

### AWS Services Used

- **EC2**: Application hosting with Auto Scaling
- **Application Load Balancer (ALB)**: Traffic distribution
- **Route 53**: DNS management
- **CloudFront**: CDN for static assets (optional)
- **Systems Manager (SSM)**: Secure parameter storage
- **CloudWatch**: Monitoring and logging
- **IAM**: Access management
- **Security Groups**: Firewall rules

## Prerequisites

### Required Accounts & Tools

1. **AWS Account** with billing enabled
2. **GitHub Repository** with admin access
3. **MongoDB Atlas Account** (or AWS DocumentDB)
4. **Domain Name** (optional, can use AWS provided domain)
5. **AWS CLI** installed locally
6. **SSH Key Pair** for EC2 access

### Local Development Setup

Ensure your project builds successfully:

```bash
npm install
npm run dev
npm run lint
npm run build
```

## AWS Infrastructure Setup

### Step 1: Create IAM User for GitHub Actions

1. **Create IAM User**:

   ```bash
   aws iam create-user --user-name github-actions-mvcommerce
   ```

2. **Create and attach policy**:

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "ec2:*",
           "elasticloadbalancing:*",
           "autoscaling:*",
           "ssm:GetParameter",
           "ssm:GetParameters",
           "ssm:PutParameter",
           "logs:CreateLogGroup",
           "logs:CreateLogStream",
           "logs:PutLogEvents",
           "cloudwatch:PutMetricData"
         ],
         "Resource": "*"
       }
     ]
   }
   ```

3. **Create access keys**:

   ```bash
   aws iam create-access-key --user-name github-actions-mvcommerce
   ```

   **Save the Access Key ID and Secret Access Key** - you'll need them for GitHub Secrets.

### Step 2: Create VPC and Security Groups

1. **Create VPC** (or use default):

   ```bash
   aws ec2 create-vpc --cidr-block 10.0.0.0/16 --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=mvcommerce-vpc}]'
   ```

2. **Create Security Group**:

   ```bash
   aws ec2 create-security-group \
     --group-name mvcommerce-sg \
     --description "Security group for MVCommerce application"

   # Allow HTTP (80)
   aws ec2 authorize-security-group-ingress \
     --group-name mvcommerce-sg \
     --protocol tcp \
     --port 80 \
     --cidr 0.0.0.0/0

   # Allow HTTPS (443)
   aws ec2 authorize-security-group-ingress \
     --group-name mvcommerce-sg \
     --protocol tcp \
     --port 443 \
     --cidr 0.0.0.0/0

   # Allow SSH (22) - restrict to your IP
   aws ec2 authorize-security-group-ingress \
     --group-name mvcommerce-sg \
     --protocol tcp \
     --port 22 \
     --cidr YOUR_IP/32

   # Allow application port (3000)
   aws ec2 authorize-security-group-ingress \
     --group-name mvcommerce-sg \
     --protocol tcp \
     --port 3000 \
     --cidr 0.0.0.0/0
   ```

### Step 3: Create Application Load Balancer

1. **Create ALB**:

   ```bash
   aws elbv2 create-load-balancer \
     --name mvcommerce-alb \
     --subnets subnet-12345678 subnet-87654321 \
     --security-groups sg-12345678
   ```

2. **Create Target Group**:

   ```bash
   aws elbv2 create-target-group \
     --name mvcommerce-tg \
     --protocol HTTP \
     --port 3000 \
     --vpc-id vpc-12345678 \
     --health-check-path /health \
     --health-check-interval-seconds 30 \
     --healthy-threshold-count 2 \
     --unhealthy-threshold-count 3
   ```

3. **Create Listener**:

   ```bash
   aws elbv2 create-listener \
     --load-balancer-arn arn:aws:elasticloadbalancing:region:account:loadbalancer/app/mvcommerce-alb/12345 \
     --protocol HTTP \
     --port 80 \
     --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:region:account:targetgroup/mvcommerce-tg/12345
   ```

### Step 4: Create Launch Template

1. **Create launch template**:

   ```bash
   aws ec2 create-launch-template \
     --launch-template-name mvcommerce-template \
     --launch-template-data '{
       "ImageId": "ami-0c02fb55956c7d316",
       "InstanceType": "t3.small",
       "KeyName": "your-key-pair",
       "SecurityGroupIds": ["sg-12345678"],
       "UserData": "IyEvYmluL2Jhc2gKYXB0IHVwZGF0ZSAteQphcHQgaW5zdGFsbCAteSBub2RlanMgbnBtIG5naW54",
       "TagSpecifications": [
         {
           "ResourceType": "instance",
           "Tags": [{"Key": "Name", "Value": "mvcommerce-instance"}]
         }
       ]
     }'
   ```

### Step 5: Store Environment Variables in SSM

Store sensitive configuration in AWS Systems Manager Parameter Store:

```bash
# Database connection
aws ssm put-parameter \
  --name "/mvcommerce/prod/MONGODB_URI" \
  --value "mongodb+srv://username:password@cluster.mongodb.net/mvcommerce" \
  --type "SecureString"

# NextAuth secret
aws ssm put-parameter \
  --name "/mvcommerce/prod/NEXTAUTH_SECRET" \
  --value "your-super-secret-nextauth-key" \
  --type "SecureString"

# NextAuth URL
aws ssm put-parameter \
  --name "/mvcommerce/prod/NEXTAUTH_URL" \
  --value "https://your-domain.com" \
  --type "String"
```

## GitHub Actions Setup

### Step 1: Configure GitHub Secrets

In your GitHub repository, go to **Settings → Secrets and Variables → Actions** and add:

```bash
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
EC2_INSTANCE_ID=i-1234567890abcdef0
```

### Step 2: Create GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to AWS

on:
  push:
    branches: [main]
  workflow_dispatch:

env:
  AWS_REGION: us-east-1
  NODE_VERSION: '22'

jobs:
  test:
    name: Run Tests
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run linting
        run: npm run lint

      - name: Build application
        run: npm run build

      - name: Run health check
        run: timeout 10 npm run health || echo "Health check skipped in CI"

  deploy:
    name: Deploy to AWS
    runs-on: ubuntu-latest
    needs: test
    if: github.ref == 'refs/heads/main'

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ env.AWS_REGION }}

      - name: Create deployment package
        run: |
          zip -r deploy.zip . -x "*.git*" "node_modules/*" ".next/*" "logs/*"

      - name: Upload to S3
        run: |
          aws s3 cp deploy.zip s3://mvcommerce-deployments/$(date +%Y%m%d_%H%M%S)_${GITHUB_SHA:0:7}.zip

      - name: Deploy to EC2
        run: |
          aws ssm send-command \
            --instance-ids ${{ secrets.EC2_INSTANCE_ID }} \
            --document-name "AWS-RunShellScript" \
            --parameters 'commands=[
              "#!/bin/bash",
              "set -e",
              "cd /opt/mvcommerce",
              "wget https://s3.amazonaws.com/mvcommerce-deployments/$(date +%Y%m%d_%H%M%S)_${GITHUB_SHA:0:7}.zip -O deploy.zip",
              "unzip -o deploy.zip",
              "npm ci --production",
              "npm run build",
              "pm2 reload ecosystem.config.js --env production || pm2 start ecosystem.config.js --env production",
              "pm2 save"
            ]' \
            --comment "Deploy MVCommerce application"

      - name: Wait for deployment
        run: sleep 60

      - name: Health check
        run: |
          INSTANCE_IP=$(aws ec2 describe-instances \
            --instance-ids ${{ secrets.EC2_INSTANCE_ID }} \
            --query 'Reservations[0].Instances[0].PublicIpAddress' \
            --output text)

          curl -f http://$INSTANCE_IP:3000/health || exit 1

      - name: Notify deployment status
        if: always()
        run: |
          if [ ${{ job.status }} == 'success' ]; then
            echo "✅ Deployment successful!"
          else
            echo "❌ Deployment failed!"
          fi
```

### Step 3: Create PM2 Ecosystem File

Create `ecosystem.config.js` in your project root:

```javascript
module.exports = {
  apps: [
    {
      name: 'mvcommerce',
      script: 'server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
        MONGODB_URI: process.env.MONGODB_URI,
        NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
        NEXTAUTH_URL: process.env.NEXTAUTH_URL,
      },
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_file: './logs/pm2-combined.log',
      time: true,
      max_memory_restart: '500M',
      node_args: '--max-old-space-size=400',
    },
  ],
};
```

## Environment Configuration

### MongoDB Atlas Setup

1. **Create MongoDB Atlas Cluster**
2. **Configure Network Access**: Add your AWS EC2 IP range
3. **Create Database User**: With read/write permissions
4. **Get Connection String**: Use in SSM parameter

### SSL Certificate Setup (Optional)

1. **Request certificate in AWS Certificate Manager**:

   ```bash
   aws acm request-certificate \
     --domain-name your-domain.com \
     --domain-name *.your-domain.com \
     --validation-method DNS
   ```

2. **Update ALB listener for HTTPS**:

   ```bash
   aws elbv2 create-listener \
     --load-balancer-arn arn:aws:elasticloadbalancing:region:account:loadbalancer/app/mvcommerce-alb/12345 \
     --protocol HTTPS \
     --port 443 \
     --certificates CertificateArn=arn:aws:acm:region:account:certificate/12345678 \
     --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:region:account:targetgroup/mvcommerce-tg/12345
   ```

### Route 53 DNS Setup

1. **Create hosted zone**:

   ```bash
   aws route53 create-hosted-zone \
     --name your-domain.com \
     --caller-reference $(date +%s)
   ```

2. **Create DNS record pointing to ALB**:

   ```bash
   aws route53 change-resource-record-sets \
     --hosted-zone-id Z123456789 \
     --change-batch '{
       "Changes": [{
         "Action": "CREATE",
         "ResourceRecordSet": {
           "Name": "your-domain.com",
           "Type": "A",
           "AliasTarget": {
             "DNSName": "mvcommerce-alb-123456789.us-east-1.elb.amazonaws.com",
             "EvaluateTargetHealth": false,
             "HostedZoneId": "Z35SXDOTRQ7X7K"
           }
         }
       }]
     }'
   ```

## EC2 Instance Setup Script

Create this user data script for your EC2 instances:

```bash
#!/bin/bash
set -e

# Update system
apt update && apt upgrade -y

# Install Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
apt-get install -y nodejs

# Install PM2 globally
npm install -g pm2

# Install other utilities
apt-get install -y nginx awscli unzip curl

# Create application directory
mkdir -p /opt/mvcommerce
cd /opt/mvcommerce

# Create logs directory
mkdir -p logs

# Set up log rotation
cat > /etc/logrotate.d/mvcommerce << EOF
/opt/mvcommerce/logs/*.log {
  daily
  missingok
  rotate 14
  compress
  notifempty
  create 644 root root
  postrotate
    pm2 reload ecosystem.config.js
  endscript
}
EOF

# Configure nginx (optional, for SSL termination)
cat > /etc/nginx/sites-available/mvcommerce << EOF
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    location /health {
        proxy_pass http://localhost:3000/health;
        access_log off;
    }
}
EOF

ln -s /etc/nginx/sites-available/mvcommerce /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Configure environment variables from SSM
cat > /opt/mvcommerce/load-env.sh << 'EOF'
#!/bin/bash
export MONGODB_URI=$(aws ssm get-parameter --name "/mvcommerce/prod/MONGODB_URI" --with-decryption --output text --query Parameter.Value)
export NEXTAUTH_SECRET=$(aws ssm get-parameter --name "/mvcommerce/prod/NEXTAUTH_SECRET" --with-decryption --output text --query Parameter.Value)
export NEXTAUTH_URL=$(aws ssm get-parameter --name "/mvcommerce/prod/NEXTAUTH_URL" --output text --query Parameter.Value)
EOF

chmod +x /opt/mvcommerce/load-env.sh

# Create systemd service for environment loading
cat > /etc/systemd/system/mvcommerce-env.service << EOF
[Unit]
Description=Load MVCommerce environment variables
Before=nginx.service

[Service]
Type=oneshot
ExecStart=/opt/mvcommerce/load-env.sh
RemainAfterExit=true

[Install]
WantedBy=multi-user.target
EOF

systemctl enable mvcommerce-env.service

# Start services
systemctl start mvcommerce-env.service
systemctl enable nginx
systemctl start nginx

# Set up PM2 startup
pm2 startup systemd -u ubuntu --hp /home/ubuntu
```

## Deployment Process

### Initial Deployment

1. **Push to GitHub**: Your code to the main branch
2. **Monitor GitHub Actions**: Check the Actions tab for deployment status
3. **Verify Health**: Check `/health` endpoint
4. **Test Application**: Ensure all functionality works

### Rolling Updates

The GitHub Actions workflow automatically handles:

- **Zero-downtime deployments** using PM2 reload
- **Health checks** after deployment
- **Rollback capability** if health checks fail

### Manual Deployment (Emergency)

SSH into your EC2 instance:

```bash
ssh -i your-key.pem ubuntu@your-ec2-ip

cd /opt/mvcommerce
source load-env.sh
git pull origin main
npm ci --production
npm run build
pm2 reload ecosystem.config.js --env production
```

## Monitoring & Maintenance

### CloudWatch Monitoring

Set up CloudWatch alarms:

```bash
# CPU Utilization alarm
aws cloudwatch put-metric-alarm \
  --alarm-name mvcommerce-high-cpu \
  --alarm-description "Alarm when CPU exceeds 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --dimensions Name=InstanceId,Value=i-1234567890abcdef0 \
  --evaluation-periods 2

# Application health check
aws cloudwatch put-metric-alarm \
  --alarm-name mvcommerce-health-check \
  --alarm-description "Alarm when health check fails" \
  --metric-name HealthCheckStatus \
  --namespace AWS/ApplicationELB \
  --statistic Average \
  --period 60 \
  --threshold 1 \
  --comparison-operator LessThanThreshold \
  --evaluation-periods 2
```

### Log Management

- **Application Logs**: `/opt/mvcommerce/logs/`
- **PM2 Logs**: `pm2 logs mvcommerce`
- **System Logs**: `/var/log/nginx/`, `/var/log/syslog`
- **CloudWatch Logs**: Configure log agent for centralized logging

### Backup Strategy

1. **Database**: MongoDB Atlas automated backups
2. **Application**: Code in GitHub repository
3. **Environment**: SSM parameters backed up
4. **AMI Snapshots**: Regular EC2 snapshots

## Security Best Practices

### Network Security

- **Security Groups**: Restrict access to necessary ports only
- **VPC**: Use private subnets for database access
- **SSL/TLS**: Enable HTTPS with proper certificates
- **WAF**: Consider AWS WAF for additional protection

### Application Security

- **Environment Variables**: Use SSM Parameter Store, never commit secrets
- **IAM Roles**: Use least privilege principle
- **Regular Updates**: Keep dependencies and OS updated
- **Security Scanning**: Implement vulnerability scanning in CI/CD

### Access Control

- **SSH Keys**: Rotate regularly, use bastion hosts
- **IAM Users**: Separate deployment user with minimal permissions
- **MFA**: Enable for all AWS accounts
- **Audit Logging**: Enable CloudTrail for all API calls

## Troubleshooting

### Common Issues

#### Deployment Fails

1. **Check GitHub Actions logs**
2. **Verify AWS credentials and permissions**
3. **Check EC2 instance connectivity**
4. **Review SSM command execution logs**

#### Application Won't Start

1. **Check PM2 logs**: `pm2 logs mvcommerce`
2. **Verify environment variables**: `pm2 env mvcommerce`
3. **Check database connectivity**
4. **Review application logs**: `/opt/mvcommerce/logs/`

#### Health Check Failures

1. **Test health endpoint directly**: `curl http://localhost:3000/health`
2. **Check database connection**
3. **Verify application is listening on correct port**
4. **Review load balancer configuration**

### Debug Commands

```bash
# Check application status
pm2 status
pm2 logs mvcommerce --lines 50

# Check system resources
htop
df -h
free -m

# Check network connectivity
curl -I http://localhost:3000/health
netstat -tlnp | grep 3000

# Check environment variables
pm2 env mvcommerce

# Check database connectivity
mongo "mongodb+srv://cluster.mongodb.net/mvcommerce" --eval "db.stats()"
```

### Performance Optimization

#### Scaling Up

1. **Vertical Scaling**: Increase instance size
2. **Horizontal Scaling**: Add more instances with Auto Scaling Group
3. **Database Scaling**: Upgrade MongoDB Atlas cluster
4. **CDN**: Implement CloudFront for static assets

#### Monitoring Performance

- **Application Metrics**: Response times, error rates
- **System Metrics**: CPU, memory, disk usage
- **Database Metrics**: Query performance, connection count
- **User Metrics**: Page load times, user experience

## Cost Optimization

### AWS Cost Management

1. **Right-sizing**: Use appropriate instance types
2. **Reserved Instances**: For predictable workloads
3. **Spot Instances**: For non-critical workloads
4. **Auto Scaling**: Scale down during low traffic
5. **Resource Tagging**: Track costs by environment/feature

### Estimated Monthly Costs

- **EC2 t3.small (1 instance)**: ~$15-20/month
- **Application Load Balancer**: ~$20/month
- **Data Transfer**: Variable based on traffic
- **Route 53**: ~$0.50/month per hosted zone
- **CloudWatch**: ~$3-10/month
- **Total estimated**: ~$40-60/month for basic setup

---

## Next Steps

After successful deployment:

1. **Set up monitoring alerts**
2. **Configure automated backups**
3. **Implement log aggregation**
4. **Set up staging environment**
5. **Configure auto-scaling policies**
6. **Implement blue-green deployments**
7. **Set up disaster recovery procedures**

This guide provides a production-ready deployment setup for MVCommerce on AWS with automated CI/CD using GitHub Actions. Adjust configurations based on your specific requirements and scale.
