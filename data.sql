CREATE DATABASE  IF NOT EXISTS `web_app` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `web_app`;
-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 192.168.1.26    Database: web_app
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `office_supply_items`
--

DROP TABLE IF EXISTS `office_supply_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `office_supply_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `item_number` varchar(30) NOT NULL,
  `item_name` varchar(180) NOT NULL,
  `description` varchar(500) NOT NULL DEFAULT '',
  `unit` varchar(60) NOT NULL,
  `unit_cost` decimal(14,2) NOT NULL DEFAULT '0.00',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `item_number` (`item_number`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `office_supply_items`
--

LOCK TABLES `office_supply_items` WRITE;
/*!40000 ALTER TABLE `office_supply_items` DISABLE KEYS */;
INSERT INTO `office_supply_items` VALUES (1,'OFFICE-001','Test Ballpen','Blue ink ballpen','pcs',0.00,'2026-08-19 05:52:21','2026-08-19 05:52:21'),(2,'1','Ballpen','Red','pcs',0.00,'2026-08-19 05:54:20','2026-08-19 07:13:19'),(4,'2','Ballpen','Blue','pcs',0.00,'2026-08-19 07:22:03','2026-08-19 07:22:03'),(5,'3','Plaque','Posthumous','pcs',0.00,'2026-08-19 07:43:50','2026-08-19 07:43:50'),(6,'4','Photocopier','Assessment Charge (Fee)','pcs',0.00,'2026-08-19 07:47:11','2026-08-19 07:49:04'),(10,'5','Bond Papaer','A4 gms 80','RIM',0.00,'2026-08-20 01:07:15','2026-08-20 01:07:15'),(11,'10','Plastic Storage Box','120 Liters Box with Wheels','pcs',0.00,'2026-08-20 03:16:18','2026-08-20 07:13:23'),(14,'12','Plastic Storage Box','Megabox 120 Liters','pcs',0.00,'2026-08-20 07:14:20','2026-08-20 07:14:20');
/*!40000 ALTER TABLE `office_supply_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_order_items`
--

DROP TABLE IF EXISTS `purchase_order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_order_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `purchase_order_id` bigint unsigned NOT NULL,
  `item_number` varchar(30) NOT NULL,
  `item_name` varchar(180) NOT NULL DEFAULT '',
  `quantity` decimal(14,3) NOT NULL DEFAULT '0.000',
  `unit` varchar(60) NOT NULL DEFAULT '',
  `description` varchar(500) NOT NULL DEFAULT '',
  `unit_cost` decimal(14,2) NOT NULL DEFAULT '0.00',
  `amount` decimal(14,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`),
  KEY `fk_purchase_order_items_order` (`purchase_order_id`),
  CONSTRAINT `fk_purchase_order_items_order` FOREIGN KEY (`purchase_order_id`) REFERENCES `purchase_orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_order_items`
--

LOCK TABLES `purchase_order_items` WRITE;
/*!40000 ALTER TABLE `purchase_order_items` DISABLE KEYS */;
INSERT INTO `purchase_order_items` VALUES (1,1,'1','',2.000,'pcs','Test item',1250.00,2500.00),(3,3,'1','',0.000,'pcs','Ballpen - Red',20.00,0.00),(4,3,'2','',0.000,'pcs','Ballpen - Blue',20.00,0.00),(5,4,'3','',0.000,'pcs','Plaque - Posthumous',2000.00,0.00),(6,5,'5','',150.000,'RIM','Bond Papaer - A4 gms 80',290.00,43500.00),(8,7,'10','',20.000,'pcs','120 Liters Heavy Duty with Wheels',1100.00,22000.00),(10,6,'10','',15.000,'pcs','120 Liters Box with Wheels',1150.00,17250.00);
/*!40000 ALTER TABLE `purchase_order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_orders`
--

DROP TABLE IF EXISTS `purchase_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `supplier_id` bigint unsigned NOT NULL,
  `gentlemen` varchar(255) NOT NULL DEFAULT '',
  `po_number` varchar(80) DEFAULT NULL,
  `po_date` date DEFAULT NULL,
  `pr_number` varchar(80) DEFAULT NULL,
  `pr_date` date DEFAULT NULL,
  `delivery_place` varchar(255) NOT NULL DEFAULT '',
  `delivery_date` date DEFAULT NULL,
  `delivery_term` varchar(120) NOT NULL DEFAULT '',
  `payment_term` varchar(120) NOT NULL DEFAULT '',
  `purpose` text NOT NULL,
  `total_amount` decimal(14,2) NOT NULL DEFAULT '0.00',
  `conforme_signature` varchar(180) NOT NULL DEFAULT '',
  `conforme_date` date DEFAULT NULL,
  `funds_available` varchar(180) NOT NULL DEFAULT '',
  `fund_amount` varchar(180) NOT NULL DEFAULT '',
  `alobs_number` varchar(120) NOT NULL DEFAULT '',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_purchase_orders_supplier` (`supplier_id`),
  CONSTRAINT `fk_purchase_orders_supplier` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_orders`
--

LOCK TABLES `purchase_orders` WRITE;
/*!40000 ALTER TABLE `purchase_orders` DISABLE KEYS */;
INSERT INTO `purchase_orders` VALUES (1,1,'Please deliver the listed items.','PO-TEST-001','2026-08-19',NULL,NULL,'',NULL,'','','Testing database persistence',2500.00,'',NULL,'','','','2026-08-19 04:49:18'),(3,4,'',NULL,NULL,NULL,NULL,'',NULL,'','','',0.00,'',NULL,'','','','2026-08-19 07:23:22'),(4,7,'','RO-2026-08-119','2026-08-18','RO-2026-08-154','2026-08-12','',NULL,'','','For retirees (Posthumous) Salamat Mabuhay Program',0.00,'',NULL,'','','','2026-08-19 07:45:24'),(5,9,'','RO-2026-08-195','2026-08-10','RO-2026-08-167','2026-08-06','',NULL,'','','',43500.00,'','2026-08-04','','','','2026-08-20 02:53:45'),(6,16,'','RO-2025-10-256',NULL,'RO-2025-10-276',NULL,'',NULL,'30 Days','30 Days','',17250.00,'',NULL,'','','','2026-08-20 06:33:59'),(7,27,'','RO-2026-05-065','2026-05-28','RO-2026-05-083','2026-05-12','',NULL,'30 Days','30 Days','',22000.00,'',NULL,'','','','2026-08-20 06:46:07');
/*!40000 ALTER TABLE `purchase_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `suppliers`
--

DROP TABLE IF EXISTS `suppliers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `suppliers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `supplier_name` varchar(180) NOT NULL,
  `address` varchar(255) NOT NULL,
  `tin` varchar(80) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tin` (`tin`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `suppliers`
--

LOCK TABLES `suppliers` WRITE;
/*!40000 ALTER TABLE `suppliers` DISABLE KEYS */;
INSERT INTO `suppliers` VALUES (1,'Test Supplier','123 Test Street, Butuan City','123-456-789-000','2026-08-19 04:30:04','2026-08-19 05:02:52'),(4,'Philcopy Corporation','Butuan City','000-169-318-00016','2026-08-19 05:45:43','2026-08-19 07:23:22'),(7,'Smyles Signages Making Services','Butuan City','221-625-997-000','2026-08-19 07:41:09','2026-08-19 07:45:24'),(9,'Datalan Communication Services','Butuan City','180-603-206-00000','2026-08-20 01:17:15','2026-08-20 02:53:45'),(16,'Compañero Commercial','Butuan City','128-218-254-000','2026-08-20 03:14:25','2026-08-20 07:16:26'),(27,'Kimson Commercial','Butuan City','153-601-704-000','2026-08-20 06:43:19','2026-08-20 06:46:07'),(31,'North-Min Auto Dealership Inc.','Baan KM3, Butuan City\nAgusan del Norte','000-000-000-0001','2026-08-24 02:00:24','2026-08-24 02:00:24'),(32,'Jay-R Ink Refilling Station','Butuan City','719228414000','2026-08-25 00:02:43','2026-08-25 00:02:43'),(33,'CMRU General Merchandise','Butuan City','938-415-440-000','2026-08-25 00:04:22','2026-08-25 00:04:22');
/*!40000 ALTER TABLE `suppliers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Test User','test@example.com','$2b$12$DRqOvekYwPSkNeQ/SW/sGev81.TeUnJYlx4st4k4oQ2pE5BnrRcQG','2026-08-19 03:14:41');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'web_app'
--

--
-- Dumping routines for database 'web_app'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-08-25 11:49:09
