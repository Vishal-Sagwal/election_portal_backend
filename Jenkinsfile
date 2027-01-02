pipeline {
    agent any
    stages {
        stage('Checkout') {
            steps { git branch: 'main', url: 'https://github.com/Vishal-Sagwal/election_portal_backend.git' }
        }
        stage('Deploy') {
            steps {
                sshagent(['backend-ec2-ssh']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=no ubuntu@15.252.122.141 "
                            cd /opt/election-backend
                            git pull origin main
                            docker compose up -d --build --force-recreate
                        "
                    '''
                }
            }
        }
    }
}