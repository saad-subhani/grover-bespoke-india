-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: grover
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `grover`
--

/*!40000 DROP DATABASE IF EXISTS `grover`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `grover` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `grover`;

--
-- Table structure for table `collections`
--

DROP TABLE IF EXISTS `collections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `collections` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(200) NOT NULL,
  `gender` varchar(20) NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `collections_is_active_idx` (`is_active`),
  KEY `collections_gender_idx` (`gender`),
  KEY `collections_is_featured_idx` (`is_featured`),
  KEY `collections_sort_order_idx` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `admins`
--

DROP TABLE IF EXISTS `admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `admins` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'admin',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `admins_email_key` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admins`
--

LOCK TABLES `admins` WRITE;
/*!40000 ALTER TABLE `admins` DISABLE KEYS */;
INSERT INTO `admins` VALUES (1,'Admin','admin@grover.com','$2b$10$8SfAsM4P/uABBwkaN3FTnucSGATQHyfn9xtJqonuCviopn9Z.0FjS','admin','2026-07-19 08:13:34.099','2026-07-19 08:13:34.099');
/*!40000 ALTER TABLE `admins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `blogs`
--

DROP TABLE IF EXISTS `blogs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `blogs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(250) NOT NULL,
  `slug` varchar(280) NOT NULL,
  `excerpt` varchar(500) NOT NULL,
  `content` mediumtext NOT NULL,
  `image_url` varchar(500) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'published',
  `published_date` date NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `meta_description` varchar(500) DEFAULT NULL,
  `meta_title` varchar(250) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `blogs_slug_key` (`slug`),
  KEY `blogs_status_published_date_idx` (`status`,`published_date`),
  KEY `blogs_slug_idx` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `blogs`
--

LOCK TABLES `blogs` WRITE;
/*!40000 ALTER TABLE `blogs` DISABLE KEYS */;
INSERT INTO `blogs` VALUES (1,'Formal Shirt Styling Hacks Every Man Should Know to Look Professional','formal-shirt-styling-hacks-every-man-should-know-to-look-professional','Key Takeaways A well-fitted formal shirt instantly improves posture, confidence, and professional presence. Learn the essential styling rules every man needs.','<p>Understanding how to style a formal shirt properly can completely transform your professional appearance. A well-fitted shirt not only looks better but also improves your posture and confidence throughout the day.</p><h2>Essential Styling Rules</h2><p>Start with the fit. The shoulder seams should align perfectly with your natural shoulder line. The cuffs should extend just past your wrist bone when your arms are relaxed. The collar should allow one finger to slide in comfortably when buttoned.</p><ul><li>Choose the right collar for your face shape</li><li>Ensure proper sleeve length</li><li>Tuck it in correctly for a clean line</li><li>Consider the fabric weight for the season</li></ul><p>These fundamentals apply whether you\'re wearing a crisp white poplin for the boardroom or a subtle patterned oxford for creative environments.</p>','/uploads/blog-formal-shirt.jpg','published','2026-03-24','2026-08-27 05:32:05.000','2026-08-27 05:32:05.000',NULL,NULL),(2,'Smart Casual Winter Office Wear for Men: Look Stylish & Professional This Season','smart-casual-winter-office-wear-for-men-look-stylish-professional-this-season','Smart casual winter office wear for men should balance professional style, warmth, and comfort. Discover the key pieces to build a versatile winter wardrobe.','<p>Navigating smart casual dress codes in winter requires strategic layering and the right fabric choices. The goal is to maintain a polished appearance while staying warm through commuting and temperature fluctuations.</p><h2>Core Winter Pieces</h2><p>A well-structured merino wool sweater over a crisp shirt provides warmth without bulk. Pair it with tailored wool trousers and leather boots for a complete look.</p><ul><li>Merino or cashmere layers for warmth</li><li>Wool or flannel trousers</li><li>Leather boots or brogues</li><li>Structured overcoat for outdoor</li></ul><p>Color palette: charcoal, navy, camel, and deep burgundy work well for winter professional settings.</p>','/uploads/blog-smart-casual.jpg','published','2026-03-24','2026-08-27 05:32:05.000','2026-08-27 05:32:05.000',NULL,NULL),(3,'Polyester vs Cotton: What\'s the Real Difference?','polyester-vs-cotton-whats-the-real-difference','What is the difference between polyester and cotton? Cotton and Polyester are the two most common fabrics in clothing. Understanding their properties helps you choose the right garment for every occasion.','<p>Choosing between polyester and cotton comes down to understanding how each fabric performs in different situations. Both have their place in a well-rounded wardrobe.</p><h2>Cotton: Natural Comfort</h2><p>Cotton is a natural fiber known for breathability and softness. It absorbs moisture, making it comfortable in warm weather, but can feel damp in humidity.</p><ul><li>Highly breathable and hypoallergenic</li><li>Soft against skin</li><li>Biodegradable and renewable</li><li>Can shrink and wrinkle</li></ul><h2>Polyester: Performance Engineered</h2><p>Polyester is a synthetic fiber designed for durability and wrinkle resistance. Modern blends offer improved breathability.</p><ul><li>Wrinkle-resistant and quick-drying</li><li>Retains shape and color well</li><li>Moisture-wicking properties</li><li>Less breathable than natural fibers</li></ul><p>Best of both worlds: cotton-poly blends combine comfort with easy care.</p>','/uploads/blog-polyester-cotton.png','published','2026-03-24','2026-08-27 05:32:05.000','2026-08-27 05:32:05.000',NULL,NULL);
/*!40000 ALTER TABLE `blogs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `parent_id` int(11) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `slug` varchar(160) NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `gender` varchar(20) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `categories_slug_key` (`slug`),
  KEY `categories_parent_id_idx` (`parent_id`),
  KEY `categories_gender_idx` (`gender`),
  CONSTRAINT `categories_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,NULL,'Business Wear','business-wear',NULL,'male','2026-07-19 08:13:34.143','2026-07-19 08:13:34.143'),(2,NULL,'Suits','suits',NULL,'male','2026-07-19 08:13:34.158','2026-07-19 08:13:34.158'),(3,NULL,'Tuxedos','tuxedos',NULL,'male','2026-07-19 08:13:34.169','2026-07-19 08:13:34.169'),(4,NULL,'Blazers','blazers',NULL,'male','2026-07-19 08:13:34.176','2026-07-19 08:13:34.176'),(5,NULL,'Shirts','shirts',NULL,'male','2026-07-19 08:13:34.186','2026-07-19 08:13:34.186'),(6,NULL,'Women\'s Wear','womens-wear',NULL,'female','2026-07-19 08:13:34.198','2026-07-19 08:13:34.198'),(7,NULL,'Women\'s Suits','womens-suits',NULL,'female','2026-07-19 08:13:34.208','2026-07-19 08:13:34.208'),(8,NULL,'Women\'s Formals','womens-formals',NULL,'female','2026-07-19 08:13:34.216','2026-07-19 08:13:34.216');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `enquiries`
--

DROP TABLE IF EXISTS `enquiries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `enquiries` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `email` varchar(190) NOT NULL,
  `contact_number` varchar(40) NOT NULL,
  `budget` varchar(80) NOT NULL,
  `appointment_mode` varchar(20) NOT NULL,
  `service` varchar(120) NOT NULL,
  `preferred_date` varchar(20) DEFAULT NULL,
  `preferred_time` varchar(20) DEFAULT NULL,
  `message` text NOT NULL,
  `accepted_terms` tinyint(1) NOT NULL DEFAULT 0,
  `status` varchar(20) NOT NULL DEFAULT 'scheduled',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `enquiries_status_idx` (`status`),
  KEY `enquiries_created_at_idx` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `enquiries`
--

LOCK TABLES `enquiries` WRITE;
/*!40000 ALTER TABLE `enquiries` DISABLE KEYS */;
INSERT INTO `enquiries` VALUES (1,'James Anderson','james.anderson@email.com','+1 2125559876','2 Lac','walk-in','Suits - Men','2025-06-10','10:00 AM','First-time bespoke suit consultation.',1,'completed','2026-07-19 08:13:34.299','2026-07-19 08:13:34.299'),(2,'Michael Brown','michael.b@email.com','+44 7700900123','3 Lac','online','Suits - Men','2025-06-10','02:00 PM','Wedding suit, interested in Italian fabric.',1,'scheduled','2026-07-19 08:13:34.314','2026-07-19 08:13:34.314'),(3,'Sofia Rodriguez','sofia.r@email.com','+34 612345678','1 Lac','online','Suits - Women','2025-06-15','03:00 PM','Corporate blazer fitting.',1,'scheduled','2026-07-19 08:13:34.328','2026-07-19 08:13:34.328'),(4,'saad subhani','saadsubhani4u@gmail.com','03096318015','1','online','Suits - Men','4','02:00 PM','ss',1,'scheduled','2026-07-20 08:24:51.132','2026-07-20 08:24:51.132'),(5,'James Anderson','james.anderson@email.com','+1 2125559876','2 Lac','walk-in','Suits - Men','2025-06-10','10:00 AM','First-time bespoke suit consultation.',1,'completed','2026-08-27 17:24:20.602','2026-08-27 17:24:20.602'),(6,'Michael Brown','michael.b@email.com','+44 7700900123','3 Lac','online','Suits - Men','2025-06-10','02:00 PM','Wedding suit, interested in Italian fabric.',1,'scheduled','2026-08-27 17:24:20.608','2026-08-27 17:24:20.608'),(7,'Sofia Rodriguez','sofia.r@email.com','+34 612345678','1 Lac','online','Suits - Women','2025-06-15','03:00 PM','Corporate blazer fitting.',1,'scheduled','2026-08-27 17:24:20.611','2026-08-27 17:24:20.611'),(8,'James Anderson','james.anderson@email.com','+1 2125559876','2 Lac','walk-in','Suits - Men','2025-06-10','10:00 AM','First-time bespoke suit consultation.',1,'completed','2026-08-27 17:39:45.686','2026-08-27 17:39:45.686'),(9,'Michael Brown','michael.b@email.com','+44 7700900123','3 Lac','online','Suits - Men','2025-06-10','02:00 PM','Wedding suit, interested in Italian fabric.',1,'scheduled','2026-08-27 17:39:45.699','2026-08-27 17:39:45.699'),(10,'Sofia Rodriguez','sofia.r@email.com','+34 612345678','1 Lac','online','Suits - Women','2025-06-15','03:00 PM','Corporate blazer fitting.',1,'scheduled','2026-08-27 17:39:45.703','2026-08-27 17:39:45.703'),(11,'James Anderson','james.anderson@email.com','+1 2125559876','2 Lac','walk-in','Suits - Men','2025-06-10','10:00 AM','First-time bespoke suit consultation.',1,'completed','2026-08-28 04:40:24.782','2026-08-28 04:40:24.782'),(12,'Michael Brown','michael.b@email.com','+44 7700900123','3 Lac','online','Suits - Men','2025-06-10','02:00 PM','Wedding suit, interested in Italian fabric.',1,'scheduled','2026-08-28 04:40:24.792','2026-08-28 04:40:24.792'),(13,'Sofia Rodriguez','sofia.r@email.com','+34 612345678','1 Lac','online','Suits - Women','2025-06-15','03:00 PM','Corporate blazer fitting.',1,'scheduled','2026-08-28 04:40:24.799','2026-08-28 04:40:24.799');
/*!40000 ALTER TABLE `enquiries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fabric_categories`
--

DROP TABLE IF EXISTS `fabric_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `fabric_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `description` varchar(500) NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fabric_categories_is_active_idx` (`is_active`),
  KEY `fabric_categories_sort_order_idx` (`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fabric_categories`
--

LOCK TABLES `fabric_categories` WRITE;
/*!40000 ALTER TABLE `fabric_categories` DISABLE KEYS */;
INSERT INTO `fabric_categories` VALUES (1,'Wedding Wear','Structured breathable fabrics for formal business wear','/collections/wedding-fabric.png',0,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(2,'Wedding & Occasion','Rich textures and refined finishes for occasions','/collections/wedding-fabric.png',1,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(3,'Lightweight Fabrics','Easy, comfortable fabrics for everyday warm weather','/collections/wedding-fabric.png',2,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(4,'Premium Fabrics','Sourced materials known for quality, feel, durability','/collections/wedding-fabric.png',3,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(5,'Wedding Wear','Structured breathable fabrics for formal business wear','/collections/wedding-fabric.png',4,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(6,'Wedding & Occasion','Rich textures and refined finishes for occasions','/collections/wedding-fabric.png',5,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(7,'Lightweight Fabrics','Easy, comfortable fabrics for everyday warm weather','/collections/wedding-fabric.png',6,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(8,'Premium Fabrics','Sourced materials known for quality, feel, durability','/collections/wedding-fabric.png',7,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(9,'Wedding Wear','Structured breathable fabrics for formal business wear','/collections/wedding-fabric.png',8,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(10,'Wedding & Occasion','Rich textures and refined finishes for occasions','/collections/wedding-fabric.png',9,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(11,'Lightweight Fabrics','Easy, comfortable fabrics for everyday warm weather','/collections/wedding-fabric.png',10,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852'),(12,'Premium Fabrics','Sourced materials known for quality, feel, durability','/collections/wedding-fabric.png',11,1,'2026-08-28 04:40:24.852','2026-08-28 04:40:24.852');
/*!40000 ALTER TABLE `fabric_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `founders`
--

DROP TABLE IF EXISTS `founders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `founders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `name` varchar(200) NOT NULL,
  `role` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `founders_is_active_idx` (`is_active`),
  KEY `founders_sort_order_idx` (`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `founders`
--

LOCK TABLES `founders` WRITE;
/*!40000 ALTER TABLE `founders` DISABLE KEYS */;
INSERT INTO `founders` VALUES (1,'Founder\'s Message','Paavni Grover','Co-Founder, Grover Bespoke','Grover was founded on a simple belief good clothing truly changes how you feel. we remain committed to creating pieces that fit well, feel right, and stand the test of time.',NULL,0,1,'2026-08-27 17:39:45.746','2026-08-27 17:39:45.746'),(2,'Chairman\'s Message','Paavni Grover','Chairman, Grover Bespoke','Grover was founded on a simple belief good clothing truly changes how you feel. we remain committed to creating pieces that fit well, feel right, and stand the test of time.',NULL,1,1,'2026-08-27 17:39:45.746','2026-08-27 17:39:45.746'),(3,'CEO\'s Message','Paavni Grover','CEO, Grover Bespoke','Grover was founded on a simple belief good clothing truly changes how you feel. we remain committed to creating pieces that fit well, feel right, and stand the test of time.',NULL,2,1,'2026-08-27 17:39:45.746','2026-08-27 17:39:45.746');
/*!40000 ALTER TABLE `founders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `order_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) DEFAULT NULL,
  `product_name` varchar(200) NOT NULL,
  `color_name` varchar(80) DEFAULT NULL,
  `size_label` varchar(20) DEFAULT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `quantity` int(11) NOT NULL,
  `line_total` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_items_order_id_fkey` (`order_id`),
  KEY `order_items_product_id_fkey` (`product_id`),
  CONSTRAINT `order_items_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `order_items_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,4,1,'Grey solid slim fit formal two piece suit.',NULL,NULL,11588.00,1,11588.00),(2,5,2,'Men\'s Formal','Yellow','X',2000.00,5,10000.00),(3,5,1,'Grey solid slim fit formal two piece suit.','Grey','48',11588.00,3,34764.00),(4,6,1,'Grey solid slim fit formal two piece suit.','Grey','46',11588.00,1,11588.00),(5,7,1,'Grey solid slim fit formal two piece suit.','Grey','44',11588.00,1,11588.00);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `orders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(190) NOT NULL,
  `contact_number` varchar(40) NOT NULL,
  `address` varchar(500) NOT NULL,
  `tailoring_for` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`tailoring_for`)),
  `interested_in` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`interested_in`)),
  `colors` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`colors`)),
  `patterns` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`patterns`)),
  `message` text NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `price` decimal(10,2) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `source` varchar(20) NOT NULL DEFAULT 'custom_form',
  `user_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `orders_status_idx` (`status`),
  KEY `orders_created_at_idx` (`created_at`),
  KEY `orders_user_id_idx` (`user_id`),
  CONSTRAINT `orders_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'Ahmed','Khan','ahmed.khan@email.com','+91 9876543210','45 Connaught Place, New Delhi - 110001','[\"Men\"]','[\"Suits\",\"Blazers\"]','[\"Black\",\"Blue\"]','[\"Pinstrips\",\"Checks\"]','Need a formal suit for a wedding in July.','completed',25000.00,'2026-07-19 08:13:34.255','2026-07-19 08:13:34.255','custom_form',NULL),(2,'John','Smith','john.smith@email.com','+44 7911123456','12 Oxford Street, London, W1D 2LB','[\"Men\"]','[\"Tuxedos\"]','[\"Black\"]','[\"Solids (No Pattern)\"]','Black tuxedo for a gala event.','in_progress',35000.00,'2026-07-19 08:13:34.273','2026-07-19 08:13:34.273','custom_form',NULL),(3,'Priya','Sharma','priya.sharma@email.com','+91 9988776655','22 Hauz Khas Village, New Delhi - 110016','[\"Women\"]','[\"Women\'s Formals\",\"Blazers\"]','[\"Grey\",\"Others\"]','[\"Nailhead\",\"Self Striped\"]','Corporate wardrobe refresh.','pending',18000.00,'2026-07-19 08:13:34.282','2026-07-19 08:13:34.282','custom_form',NULL),(4,'T','','t@t.com','1234567890','123 Street','[]','[]','[]','[]','','pending',11588.00,'2026-07-20 10:17:15.536','2026-07-20 10:17:15.536','cart_checkout',NULL),(5,'saad subhani','subhani','saadsubhani4u@gmail.com','03096318015','al najaf colony #2','[]','[]','[]','[]','s','pending',44764.00,'2026-07-20 10:18:43.847','2026-07-20 10:18:43.847','cart_checkout',NULL),(6,'saad subhani','subhani','saadsubhani4u@gmail.com','03096318015','al najaf colony #2','[]','[]','[]','[]','ss','pending',11588.00,'2026-07-20 10:23:45.257','2026-07-20 10:23:45.257','cart_checkout',NULL),(7,'saad subhani','subhani','saadsubhani4u@gmail.com','03096318015','al najaf colony #2','[]','[]','[]','[]','s','pending',11588.00,'2026-07-20 10:25:22.666','2026-07-20 10:25:22.666','cart_checkout',NULL),(10,'Ahmed','Khan','ahmed.khan@email.com','+91 9876543210','45 Connaught Place, New Delhi - 110001','[\"Men\"]','[\"Suits\",\"Blazers\"]','[\"Black\",\"Blue\"]','[\"Pinstrips\",\"Checks\"]','Need a formal suit for a wedding in July.','completed',25000.00,'2026-08-27 17:24:20.585','2026-08-27 17:24:20.585','custom_form',NULL),(11,'John','Smith','john.smith@email.com','+44 7911123456','12 Oxford Street, London, W1D 2LB','[\"Men\"]','[\"Tuxedos\"]','[\"Black\"]','[\"Solids (No Pattern)\"]','Black tuxedo for a gala event.','in_progress',35000.00,'2026-08-27 17:24:20.594','2026-08-27 17:24:20.594','custom_form',NULL),(12,'Priya','Sharma','priya.sharma@email.com','+91 9988776655','22 Hauz Khas Village, New Delhi - 110016','[\"Women\"]','[\"Women\'s Formals\",\"Blazers\"]','[\"Grey\",\"Others\"]','[\"Nailhead\",\"Self Striped\"]','Corporate wardrobe refresh.','pending',18000.00,'2026-08-27 17:24:20.599','2026-08-27 17:24:20.599','custom_form',NULL),(13,'Ahmed','Khan','ahmed.khan@email.com','+91 9876543210','45 Connaught Place, New Delhi - 110001','[\"Men\"]','[\"Suits\",\"Blazers\"]','[\"Black\",\"Blue\"]','[\"Pinstrips\",\"Checks\"]','Need a formal suit for a wedding in July.','completed',25000.00,'2026-08-27 17:39:45.663','2026-08-27 17:39:45.663','custom_form',NULL),(14,'John','Smith','john.smith@email.com','+44 7911123456','12 Oxford Street, London, W1D 2LB','[\"Men\"]','[\"Tuxedos\"]','[\"Black\"]','[\"Solids (No Pattern)\"]','Black tuxedo for a gala event.','in_progress',35000.00,'2026-08-27 17:39:45.670','2026-08-27 17:39:45.670','custom_form',NULL),(15,'Priya','Sharma','priya.sharma@email.com','+91 9988776655','22 Hauz Khas Village, New Delhi - 110016','[\"Women\"]','[\"Women\'s Formals\",\"Blazers\"]','[\"Grey\",\"Others\"]','[\"Nailhead\",\"Self Striped\"]','Corporate wardrobe refresh.','pending',18000.00,'2026-08-27 17:39:45.680','2026-08-27 17:39:45.680','custom_form',NULL),(16,'Ahmed','Khan','ahmed.khan@email.com','+91 9876543210','45 Connaught Place, New Delhi - 110001','[\"Men\"]','[\"Suits\",\"Blazers\"]','[\"Black\",\"Blue\"]','[\"Pinstrips\",\"Checks\"]','Need a formal suit for a wedding in July.','completed',25000.00,'2026-08-28 04:40:24.740','2026-08-28 04:40:24.740','custom_form',NULL),(17,'John','Smith','john.smith@email.com','+44 7911123456','12 Oxford Street, London, W1D 2LB','[\"Men\"]','[\"Tuxedos\"]','[\"Black\"]','[\"Solids (No Pattern)\"]','Black tuxedo for a gala event.','in_progress',35000.00,'2026-08-28 04:40:24.752','2026-08-28 04:40:24.752','custom_form',NULL),(18,'Priya','Sharma','priya.sharma@email.com','+91 9988776655','22 Hauz Khas Village, New Delhi - 110016','[\"Women\"]','[\"Women\'s Formals\",\"Blazers\"]','[\"Grey\",\"Others\"]','[\"Nailhead\",\"Self Striped\"]','Corporate wardrobe refresh.','pending',18000.00,'2026-08-28 04:40:24.762','2026-08-28 04:40:24.762','custom_form',NULL);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_colors`
--

DROP TABLE IF EXISTS `product_colors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `product_colors` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) NOT NULL,
  `name` varchar(80) NOT NULL,
  `code` varchar(40) NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `product_colors_product_id_fkey` (`product_id`),
  CONSTRAINT `product_colors_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_colors`
--

LOCK TABLES `product_colors` WRITE;
/*!40000 ALTER TABLE `product_colors` DISABLE KEYS */;
INSERT INTO `product_colors` VALUES (5,2,'Yellow','',NULL,0),(8,1,'Khaki','C6354',NULL,0),(9,1,'Grey','C7354',NULL,1);
/*!40000 ALTER TABLE `product_colors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_images`
--

DROP TABLE IF EXISTS `product_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `product_images` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) NOT NULL,
  `image_url` varchar(500) NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `product_images_product_id_fkey` (`product_id`),
  CONSTRAINT `product_images_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_images`
--

LOCK TABLES `product_images` WRITE;
/*!40000 ALTER TABLE `product_images` DISABLE KEYS */;
INSERT INTO `product_images` VALUES (9,1,'/uploads/1784542137382-163868462.png',0),(10,1,'/uploads/1784542137393-930268458.webp',1);
/*!40000 ALTER TABLE `product_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_sizes`
--

DROP TABLE IF EXISTS `product_sizes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `product_sizes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) NOT NULL,
  `size_label` varchar(20) NOT NULL,
  `is_available` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `product_sizes_product_id_fkey` (`product_id`),
  CONSTRAINT `product_sizes_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_sizes`
--

LOCK TABLES `product_sizes` WRITE;
/*!40000 ALTER TABLE `product_sizes` DISABLE KEYS */;
INSERT INTO `product_sizes` VALUES (12,2,'X',1),(22,1,'44',1),(23,1,'46',1),(24,1,'48',1),(25,1,'50',1),(26,1,'52',1),(27,1,'54',1),(28,1,'56',0),(29,1,'58',0),(30,1,'60',0);
/*!40000 ALTER TABLE `product_sizes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_sub_categories`
--

DROP TABLE IF EXISTS `product_sub_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `product_sub_categories` (
  `product_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  PRIMARY KEY (`product_id`,`category_id`),
  KEY `product_sub_categories_category_id_fkey` (`category_id`),
  CONSTRAINT `product_sub_categories_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `product_sub_categories_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_sub_categories`
--

LOCK TABLES `product_sub_categories` WRITE;
/*!40000 ALTER TABLE `product_sub_categories` DISABLE KEYS */;
/*!40000 ALTER TABLE `product_sub_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sku` varchar(64) NOT NULL,
  `name` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `gender` varchar(20) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `currency` varchar(8) NOT NULL DEFAULT 'INR',
  `description` text DEFAULT NULL,
  `materials` text DEFAULT NULL,
  `details` text DEFAULT NULL,
  `packaging` text DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `inventory_mode` varchar(20) NOT NULL DEFAULT 'unlimited',
  `stock_quantity` int(11) DEFAULT NULL,
  `size_chart` varchar(500) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `products_sku_key` (`sku`),
  UNIQUE KEY `products_slug_key` (`slug`),
  KEY `products_status_idx` (`status`),
  KEY `products_category_id_idx` (`category_id`),
  KEY `products_slug_idx` (`slug`),
  CONSTRAINT `products_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'26IMZ4068PFCK','Grey solid slim fit formal two piece suit.','grey-solid-slim-fit-formal-two-piece-suit','male',1,11588.00,'INR','The sharp and tailored silhouette of a tuxedo is paired with a sophisticated notch lapel, front button closure, and practical flap pockets. Crafted with refined fabric and clean finishing, this piece is made for formal occasions, evening events, and polished business settings.','A refined suiting fabric with a smooth surface, structured drape, and comfortable hand feel. Designed to hold its shape through long wear while keeping a polished finish.','Slim fit two-piece suit with structured shoulders, front closure, flap pockets, pressed trousers, and a clean formal profile.','Packed with care to protect the garment during delivery and preserve its shape on arrival.','active','unlimited',NULL,'2026-07-19 08:13:34.227','2026-07-20 10:10:01.294'),(2,'123-21','Men\'s Formal','men-s-formal','male',1,2000.00,'INR','<p><strong>jsjsj</strong></p>','jsjs','jsj','jsj','active','unlimited',NULL,'2026-07-20 08:02:42.433','2026-07-20 10:06:57.343');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `social_links`
--

DROP TABLE IF EXISTS `social_links`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `social_links` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `platform` varchar(40) NOT NULL,
  `url` varchar(500) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `social_links_platform_key` (`platform`),
  KEY `social_links_is_active_idx` (`is_active`),
  KEY `social_links_sort_order_idx` (`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `social_links`
--

LOCK TABLES `social_links` WRITE;
/*!40000 ALTER TABLE `social_links` DISABLE KEYS */;
INSERT INTO `social_links` VALUES (1,'instagram',NULL,0,1,'2026-08-27 17:24:20.624','2026-08-28 03:50:00.855'),(2,'facebook',NULL,1,1,'2026-08-27 17:24:20.629','2026-08-27 17:24:20.629'),(3,'youtube',NULL,2,1,'2026-08-27 17:24:20.637','2026-08-27 17:27:01.551'),(4,'twitter',NULL,3,1,'2026-08-27 17:24:20.641','2026-08-27 17:24:20.641'),(5,'linkedin',NULL,4,1,'2026-08-27 17:24:20.645','2026-08-27 17:24:20.645'),(6,'pinterest',NULL,5,1,'2026-08-27 17:24:20.649','2026-08-27 17:24:20.649'),(7,'whatsapp',NULL,6,1,'2026-08-27 17:24:20.653','2026-08-27 17:24:20.653');
/*!40000 ALTER TABLE `social_links` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `testimonials`
--

DROP TABLE IF EXISTS `testimonials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `testimonials` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `location` varchar(120) NOT NULL,
  `review` text NOT NULL,
  `image_url` varchar(500) NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `testimonials_is_active_idx` (`is_active`),
  KEY `testimonials_sort_order_idx` (`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `testimonials`
--

LOCK TABLES `testimonials` WRITE;
/*!40000 ALTER TABLE `testimonials` DISABLE KEYS */;
INSERT INTO `testimonials` VALUES (1,'Mr. Arthur Pendeltons','London','The craftsmanship is unparalleled. I\'ve never felt more confident in a suit. Grover\'s attention to detail is truly something special.','/uploads/testimonial-arthur-pendelton.jpg',0,0,'2026-08-27 05:01:14.070','2026-08-27 18:54:47.908'),(2,'Mr. Karan Kathuria','New Delhi','Impeccable service from start to finish. The team at Grover Bespoke knows exactly how to craft a suit that fits both your body and personality.','/uploads/testimonial-karan-kathuria.jpg',1,1,'2026-08-27 05:01:14.070','2026-08-27 05:01:14.070'),(3,'Mr. Sam Relph','Turkey','Amazing selection.. Amazing service.. Have been visiting Grover\'s for all my custom tailoring needs since the last 10 years and all I can say is that this is the best collection and tailoring services I\'ve seen in my life.','/uploads/testimonial-sam-relph.jpg',2,1,'2026-08-27 05:01:14.070','2026-08-27 05:01:14.070'),(4,'Mr. Francis Taylor','New Delhi','A masterpiece of tailoring. The fabric quality and the precision of the cut are beyond anything I\'ve experienced before.','/uploads/testimonial-francis-taylor.jpg',3,1,'2026-08-27 05:01:14.070','2026-08-27 05:01:14.070');
/*!40000 ALTER TABLE `testimonials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `phone` varchar(40) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_token_expiry` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_key` (`email`),
  KEY `users_created_at_idx` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (3,'saad subhani','saadsubhani4u@gmail.com','$2b$10$HabVZ/8ZqdPe.k0wDw80f.ijoFuk3ilNBpbJ5Kq.o8glDMhzQ35hq',NULL,'2026-08-27 18:26:00.554','2026-08-27 18:26:00.554',NULL,NULL),(4,'Reset Test','reset-test-1787855679362@example.com','$2b$10$2q9NwpE4TFekeMKExDD0V.cv4Gw5S10ah9eXcRdenSO1z2Zs2whY.',NULL,'2026-08-27 18:34:39.627','2026-08-27 18:34:39.863',NULL,NULL),(5,'Profile Check','profile-check-1787855745480@example.com','$2b$10$ZR8QdKFCAUOa9zhYMECIsOaMygbS19xShtp35Q4NW4I/ltWtXz9JK',NULL,'2026-08-27 18:35:45.747','2026-08-27 18:35:45.747',NULL,NULL),(6,'FTest','ftest-1787888762814@example.com','$2b$10$VZ42nVYvIqE8Ed/r2mcVUuroOF8WGHq7L78pvQSU5kNE7qOD1XMl2',NULL,'2026-08-28 03:46:02.980','2026-08-28 03:46:03.189',NULL,NULL),(7,'FTest','ftest-1787889000908@example.com','$2b$10$YkMoJM55Mm4K5u6KtzHxPeJmBZiZqlXd1XKgayCuyVO9DWbT1R0Ta',NULL,'2026-08-28 03:50:01.065','2026-08-28 03:50:01.254',NULL,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `videos`
--

DROP TABLE IF EXISTS `videos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `videos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(250) NOT NULL,
  `video_type` varchar(20) NOT NULL DEFAULT 'self_hosted',
  `video_url` varchar(500) NOT NULL,
  `cover_image` varchar(500) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `videos_is_active_idx` (`is_active`),
  KEY `videos_sort_order_idx` (`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `videos`
--

LOCK TABLES `videos` WRITE;
/*!40000 ALTER TABLE `videos` DISABLE KEYS */;
INSERT INTO `videos` VALUES (1,'Understanding Fabric Weaves','self_hosted','/uploads/video-fabric-weave.mp4','/collections/tailor.png',0,1,'2026-08-27 17:24:20.661','2026-08-27 17:24:20.661'),(2,'Choosing the Right Fabric','youtube','https://www.youtube.com/embed/dQw4w9WgXcQ','/collections/thumb2.png',1,1,'2026-08-27 17:24:20.661','2026-08-27 17:24:20.661'),(3,'Seasonal Fabric Guide','youtube','https://www.youtube.com/embed/dQw4w9WgXcQ','/collections/thumb3.png',2,1,'2026-08-27 17:24:20.661','2026-08-27 17:24:20.661');
/*!40000 ALTER TABLE `videos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'grover'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-08-28 10:56:26
