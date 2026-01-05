#!/bin/bash
set -euo pipefail

IMAGE_NAME="cc-frontend"
NAMESPACE="cc"
DELETE_LAST_IMAGE=true

USE_KIND="${USE_KIND:-0}"
KIND_CLUSTER_NAME="${KIND_CLUSTER_NAME:-cc}"
LOAD_KIND_IMAGE="${LOAD_KIND_IMAGE:-0}"

if [ "${DELETE_LAST_IMAGE}" = true ]; then
  echo "Deleting last ${IMAGE_NAME} image (if exists)"
  docker rmi -f "${IMAGE_NAME}" 2>/dev/null || true
fi

echo "Building image ${IMAGE_NAME}"
docker build -t "${IMAGE_NAME}" .

if [ "${USE_KIND}" = "1" ] && [ "${LOAD_KIND_IMAGE}" = "1" ]; then
  command -v kind >/dev/null 2>&1 || { echo "ERROR: missing kind"; exit 1; }
  echo "Loading image ${IMAGE_NAME} into kind cluster ${KIND_CLUSTER_NAME}"
  kind load docker-image "${IMAGE_NAME}" --name "${KIND_CLUSTER_NAME}"
fi

echo "Ensuring namespace ${NAMESPACE}"
kubectl create namespace "${NAMESPACE}" 2>/dev/null || true

echo "Deploying cc-frontend"
kubectl apply -f k8s/cc-frontend-deployment.yaml
kubectl apply -f k8s/cc-frontend-service.yaml

echo "Waiting for rollout"
kubectl rollout status deploy/cc-frontend -n "${NAMESPACE}"

echo ""
echo "Done."
echo "Frontend: http://localhost:30040"
